"""
Antrenare BERT fine-tuned pentru:
1) is_bullying (binary)
2) bullying_types (multi-label, 8 tipuri)
3) severity (multi-clasă: scazuta, medie, ridicata)

Input: data/bert_dataset.csv
Output: models_bert/is_bullying, models_bert/bullying_types, models_bert/severity

Opțional:
  python bert_train.py --only-types
  python bert_train.py --only-binary
  python bert_train.py --only-severity
"""

from __future__ import annotations

import sys
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np
import pandas as pd
import torch
from datasets import Dataset
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, f1_score
from transformers import (
    AutoTokenizer,
    AutoModelForSequenceClassification,
    TrainingArguments,
    Trainer,
)

ROOT = Path(__file__).parent
DATA_PATH = ROOT / "data" / "bert_dataset.csv"
OUT_DIR = ROOT / "models_bert"
BASE_MODEL = "dumitrescustefan/bert-base-romanian-cased-v1"

LABEL_COLS: List[str] = [
    "verbal",
    "amenintare",
    "discriminare",
    "sexual",
    "cyber",
    "doxxing",
    "santaj",
    "excludere",
]

SEVERITY_LABELS: List[str] = ["scazuta", "medie", "ridicata"]

def compute_metrics_binary(eval_pred) -> Dict[str, float]:
    logits, labels = eval_pred
    preds = np.argmax(logits, axis=-1)
    return {
        "accuracy": accuracy_score(labels, preds),
        "macro_f1": f1_score(labels, preds, average="macro", zero_division=0),
    }

def compute_metrics_multilabel(eval_pred) -> Dict[str, float]:
    logits, labels = eval_pred
    probs = torch.sigmoid(torch.tensor(logits)).numpy()
    preds = (probs > 0.5).astype(int)
    y = labels.astype(int)

    hamming = float((preds == y).mean())
    subset = float((preds == y).all(axis=1).mean())
    return {
        "macro_f1": f1_score(y, preds, average="macro", zero_division=0),
        "micro_f1": f1_score(y, preds, average="micro", zero_division=0),
        "hamming_accuracy": hamming,
        "subset_accuracy": subset,
    }

def make_hf_dataset_binary(df: pd.DataFrame) -> Tuple[Dataset, Dataset, Dict[int, str], Dict[str, int]]:
    label_col = "is_bullying"
    labels = sorted(df[label_col].astype(str).unique().tolist())
    label2id = {l: i for i, l in enumerate(labels)}
    id2label = {i: l for l, i in label2id.items()}

    train_df, val_df = train_test_split(
        df[["text", label_col]],
        test_size=0.15,
        random_state=42,
        stratify=df[label_col].astype(str),
    )

    train_df = train_df.copy()
    val_df = val_df.copy()
    train_df["label"] = train_df[label_col].astype(str).map(label2id)
    val_df["label"] = val_df[label_col].astype(str).map(label2id)

    return (
        Dataset.from_pandas(train_df[["text", "label"]]),
        Dataset.from_pandas(val_df[["text", "label"]]),
        id2label,
        label2id,
    )

def make_hf_dataset_severity(df: pd.DataFrame) -> Tuple[Dataset, Dataset, Dict[int, str], Dict[str, int]]:
    d = df.copy()
    d["sev"] = d["severity"].astype(str).str.strip().str.lower()
    d = d[d["sev"].isin(SEVERITY_LABELS)]
    label2id = {lab: i for i, lab in enumerate(SEVERITY_LABELS)}
    id2label = {i: lab for lab, i in label2id.items()}
    d["label"] = d["sev"].map(label2id)

    strat = d["label"] if d["label"].value_counts().min() >= 2 else None
    train_df, val_df = train_test_split(
        d[["text", "label"]],
        test_size=0.15,
        random_state=42,
        stratify=strat,
    )

    return (
        Dataset.from_pandas(train_df.reset_index(drop=True)),
        Dataset.from_pandas(val_df.reset_index(drop=True)),
        id2label,
        label2id,
    )

def compute_metrics_severity(eval_pred) -> Dict[str, float]:
    logits, labels = eval_pred
    preds = np.argmax(logits, axis=-1)
    return {
        "accuracy": accuracy_score(labels, preds),
        "macro_f1": f1_score(labels, preds, average="macro", zero_division=0),
    }

def make_hf_dataset_multilabel(df: pd.DataFrame) -> Tuple[Dataset, Dataset]:
    df = df.copy()
    df["labels"] = df[LABEL_COLS].values.astype(np.float32).tolist()

    train_df, val_df = train_test_split(
        df[["text", "labels"]],
        test_size=0.15,
        random_state=42,
        stratify=df["is_bullying"].astype(int),
    )

    return Dataset.from_pandas(train_df), Dataset.from_pandas(val_df)

def train_binary(df: pd.DataFrame) -> None:
    name = "is_bullying"
    print(f"\n=== Train {name} ===")
    tokenizer = AutoTokenizer.from_pretrained(BASE_MODEL)

    train_ds, val_ds, id2label, label2id = make_hf_dataset_binary(df)

    def tokenize_fn(examples):
        return tokenizer(examples["text"], truncation=True, padding="max_length", max_length=128)

    train_ds = train_ds.map(tokenize_fn, batched=True)
    val_ds = val_ds.map(tokenize_fn, batched=True)
    train_ds = train_ds.remove_columns(["text"])
    val_ds = val_ds.remove_columns(["text"])
    train_ds.set_format("torch")
    val_ds.set_format("torch")

    model = AutoModelForSequenceClassification.from_pretrained(
        BASE_MODEL,
        num_labels=len(label2id),
        id2label=id2label,
        label2id=label2id,
    )

    out_path = OUT_DIR / name
    args = TrainingArguments(
        output_dir=str(out_path / "checkpoints"),
        eval_strategy="epoch",
        save_strategy="epoch",
        load_best_model_at_end=True,
        metric_for_best_model="macro_f1",
        greater_is_better=True,
        learning_rate=2e-5,
        lr_scheduler_type="cosine",
        warmup_ratio=0.1,
        per_device_train_batch_size=16,
        per_device_eval_batch_size=16,
        num_train_epochs=4,
        weight_decay=0.01,
        logging_steps=50,
        save_total_limit=2,
        report_to="none",
    )

    trainer = Trainer(
        model=model,
        args=args,
        train_dataset=train_ds,
        eval_dataset=val_ds,
        compute_metrics=compute_metrics_binary,
    )
    trainer.train()
    print(f"{name} metrics:", trainer.evaluate())

    out_path.mkdir(parents=True, exist_ok=True)
    trainer.save_model(str(out_path))
    tokenizer.save_pretrained(str(out_path))
    print(f"Saved -> {out_path}")

def train_multilabel_types(df: pd.DataFrame) -> None:
    name = "bullying_types"
    print(f"\n=== Train {name} (multi-label x{len(LABEL_COLS)}) ===")
    tokenizer = AutoTokenizer.from_pretrained(BASE_MODEL)

    train_ds, val_ds = make_hf_dataset_multilabel(df)

    def tokenize_fn(examples):
        return tokenizer(examples["text"], truncation=True, padding="max_length", max_length=128)

    train_ds = train_ds.map(tokenize_fn, batched=True)
    val_ds = val_ds.map(tokenize_fn, batched=True)
    train_ds = train_ds.remove_columns(["text"])
    val_ds = val_ds.remove_columns(["text"])
    train_ds.set_format("torch")
    val_ds.set_format("torch")

    id2label = {i: n for i, n in enumerate(LABEL_COLS)}
    label2id = {n: i for i, n in enumerate(LABEL_COLS)}

    model = AutoModelForSequenceClassification.from_pretrained(
        BASE_MODEL,
        num_labels=len(LABEL_COLS),
        problem_type="multi_label_classification",
        id2label=id2label,
        label2id=label2id,
    )

    out_path = OUT_DIR / name
    args = TrainingArguments(
        output_dir=str(out_path / "checkpoints"),
        eval_strategy="epoch",
        save_strategy="epoch",
        load_best_model_at_end=True,
        metric_for_best_model="macro_f1",
        greater_is_better=True,
        learning_rate=2e-5,
        lr_scheduler_type="cosine",
        warmup_ratio=0.1,
        per_device_train_batch_size=16,
        per_device_eval_batch_size=16,
        num_train_epochs=4,
        weight_decay=0.01,
        logging_steps=50,
        save_total_limit=2,
        report_to="none",
    )

    trainer = Trainer(
        model=model,
        args=args,
        train_dataset=train_ds,
        eval_dataset=val_ds,
        compute_metrics=compute_metrics_multilabel,
    )
    trainer.train()
    print(f"{name} metrics:", trainer.evaluate())

    out_path.mkdir(parents=True, exist_ok=True)
    trainer.save_model(str(out_path))
    tokenizer.save_pretrained(str(out_path))
    print(f"Saved -> {out_path}")

def train_severity(df: pd.DataFrame) -> None:
    name = "severity"
    print(f"\n=== Train {name} (multi-clasă x{len(SEVERITY_LABELS)}) ===")
    tokenizer = AutoTokenizer.from_pretrained(BASE_MODEL)

    train_ds, val_ds, id2label, label2id = make_hf_dataset_severity(df)

    def tokenize_fn(examples):
        return tokenizer(examples["text"], truncation=True, padding="max_length", max_length=128)

    train_ds = train_ds.map(tokenize_fn, batched=True)
    val_ds = val_ds.map(tokenize_fn, batched=True)
    train_ds = train_ds.remove_columns(["text"])
    val_ds = val_ds.remove_columns(["text"])
    train_ds.set_format("torch")
    val_ds.set_format("torch")

    model = AutoModelForSequenceClassification.from_pretrained(
        BASE_MODEL,
        num_labels=len(label2id),
        problem_type="single_label_classification",
        id2label=id2label,
        label2id=label2id,
    )

    out_path = OUT_DIR / name
    args = TrainingArguments(
        output_dir=str(out_path / "checkpoints"),
        eval_strategy="epoch",
        save_strategy="epoch",
        load_best_model_at_end=True,
        metric_for_best_model="macro_f1",
        greater_is_better=True,
        learning_rate=2e-5,
        lr_scheduler_type="cosine",
        warmup_ratio=0.1,
        per_device_train_batch_size=16,
        per_device_eval_batch_size=16,
        num_train_epochs=4,
        weight_decay=0.01,
        logging_steps=50,
        save_total_limit=2,
        report_to="none",
    )

    trainer = Trainer(
        model=model,
        args=args,
        train_dataset=train_ds,
        eval_dataset=val_ds,
        compute_metrics=compute_metrics_severity,
    )
    trainer.train()
    print(f"{name} metrics:", trainer.evaluate())

    out_path.mkdir(parents=True, exist_ok=True)
    trainer.save_model(str(out_path))
    tokenizer.save_pretrained(str(out_path))
    print(f"Saved -> {out_path}")

def main() -> None:
    if not DATA_PATH.exists():
        raise FileNotFoundError(
            f"Lipseste {DATA_PATH}. Ruleaza intai: python prepare_bert_dataset.py"
        )

    df = pd.read_csv(DATA_PATH)
    required = {"text", "is_bullying", "severity"} | set(LABEL_COLS)
    if not required.issubset(df.columns):
        raise ValueError(f"Dataset invalid. Coloane necesare: {sorted(required)}")

    OUT_DIR.mkdir(parents=True, exist_ok=True)

    argv = set(sys.argv[1:])
    if "--only-types" in argv:
        train_multilabel_types(df)
    elif "--only-binary" in argv:
        train_binary(df)
    elif "--only-severity" in argv:
        train_severity(df)
    else:
        train_binary(df)
        train_multilabel_types(df)
        train_severity(df)

    print("\nTraining BERT complet.")
    print("Ruleaza predictia cu: python bert_predict.py")

if __name__ == "__main__":
    main()
