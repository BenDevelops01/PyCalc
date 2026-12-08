# PyCalc — Simple & Scientific Python Calculator

A lightweight, dependency-free Python 3 calculator supporting **Simple Mode** (four-function arithmetic, modulo, grouping) and **Scientific Mode** (trigonometry in DEG/RAD, logarithms, powers, roots, factorials, and mathematical constants) using a safe AST evaluator.

## Features

- **Simple Mode**: `+`, `-`, `*`, `/`, `%`, unary `+`/`-`, and parentheses.
- **Scientific Mode**: `sin`, `cos`, `tan`, `asin`, `acos`, `atan`, `sinh`, `cosh`, `tanh`, `log`, `ln`, `exp`, `sqrt`, `cbrt`, `factorial`, `abs`, `^` / `**`, plus `pi`, `e`, and `tau`.
- **Safe Evaluation**: Parses expressions with Python's `ast` module rather than `eval()`.
- **CLI & JSON Output**: Use interactively in your terminal or script it with `--expr` and `--json`.

## Quick Start

```bash
# Interactive Simple Mode
python3 calculator.py --mode simple

# Interactive Scientific Mode (degrees)
python3 calculator.py --mode scientific --angle deg

# Single expression evaluation
python3 calculator.py --mode scientific --angle deg --expr "sin(30) + sqrt(16)"
```

## Run Tests

```bash
python3 -m unittest test_calculator.py -v
```
