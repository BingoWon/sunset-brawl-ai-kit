#!/usr/bin/env python3
"""
PyTorch -> Sunset Brawl `sunset-brawl-mlp-v2` (int16_b64) Exporter Example.
Train any 1..3 hidden-layer PyTorch MLP (64 -> H1 [-> H2 [-> H3]] -> 15) with PPO/SAC/Imitation Learning,
then export it directly to a compact JSON ready for JoYiHub AI Model Workshop upload!
"""

import base64
import json
import struct
from datetime import datetime, timezone
from typing import Iterable, List

import numpy as np


def flatten_linear_layers(weights_and_biases: Iterable[tuple[np.ndarray, np.ndarray]]) -> np.ndarray:
    """
    Flattens [(W0, b0), (W1, b1), ...] matching NeuralPolicy.ts exact row-major layout:
      W_l shape = (out_dim, in_dim)  (exact PyTorch nn.Linear.weight shape!)
      b_l shape = (out_dim,)         (exact PyTorch nn.Linear.bias shape!)
    """
    chunks: List[np.ndarray] = []
    for w, b in weights_and_biases:
        w32 = np.asarray(w, dtype=np.float32)
        b32 = np.asarray(b, dtype=np.float32)
        assert w32.ndim == 2 and b32.ndim == 1 and w32.shape[0] == b32.shape[0]
        chunks.append(w32.reshape(-1))
        chunks.append(b32.reshape(-1))
    return np.concatenate(chunks, axis=0)


def encode_int16_b64(vec: np.ndarray) -> tuple[str, float]:
    max_abs = float(np.max(np.abs(vec))) if vec.size > 0 else 0.0
    scale = (max_abs / 32767.0) if max_abs > 1e-6 else (1.0 / 32767.0)
    quant = np.clip(np.round(vec / scale), -32767, 32767).astype("<i2")
    b64 = base64.b64encode(quant.tobytes()).decode("ascii")
    return b64, float(f"{scale:.7g}")


def export_shared_mlp_v2(
    layers: List[tuple[np.ndarray, np.ndarray]],
    out_path: str,
    *,
    name: str = "PyTorchBrawler",
    author: str = "Researcher",
    notes: str = "Exported from PyTorch",
    activation: str = "tanh",
    trained_matches: int = 0,
) -> None:
    assert layers[0][0].shape[1] == 64, "First layer in_features must be 64"
    assert layers[-1][0].shape[0] == 15, "Last layer out_features must be 15"
    hidden_dims = [int(w.shape[0]) for w, _ in layers[:-1]]
    assert 1 <= len(hidden_dims) <= 3, "Must have 1..3 hidden layers"
    assert activation in ("tanh", "relu", "gelu")

    flat = flatten_linear_layers(layers)
    b64, scale = encode_int16_b64(flat)
    payload = {
        "format": "sunset-brawl-mlp-v2",
        "name": name[:32],
        "author": author[:24],
        "notes": notes[:120],
        "generation": "pytorch_v2",
        "obsDim": 64,
        "hiddenDims": hidden_dims,
        "actDim": 15,
        "activation": activation,
        "encoding": "int16_b64",
        "scale": scale,
        "trainedMatches": int(trained_matches),
        "createdAt": datetime.now(timezone.utc).isoformat(),
        "shared": b64,
    }
    with open(out_path, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False)
    print(f"Exported {out_path} | arch=64->{'->'.join(map(str, hidden_dims))}->15 ({activation}) | params={flat.size}")


if __name__ == "__main__":
    # Example without requiring torch installed (replace with [(m.weight.detach().numpy(), m.bias.detach().numpy()) ...]):
    rng = np.random.default_rng(42)
    w1 = rng.normal(0, np.sqrt(1.5 / 64), size=(64, 64)).astype(np.float32)
    b1 = np.zeros(64, dtype=np.float32)
    w2 = rng.normal(0, np.sqrt(1.5 / 64), size=(32, 64)).astype(np.float32)
    b2 = np.zeros(32, dtype=np.float32)
    w3 = rng.normal(0, np.sqrt(1.2 / 32), size=(15, 32)).astype(np.float32)
    b3 = np.zeros(15, dtype=np.float32)
    export_shared_mlp_v2([(w1, b1), (w2, b2), (w3, b3)], "pytorch_demo_model.json", activation="gelu")
