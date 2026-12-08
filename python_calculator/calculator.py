#!/usr/bin/env python3
"""PyCalc: Safe AST-based Simple & Scientific Python Calculator."""

from __future__ import annotations

import argparse
import ast
import json
import math
import operator
import sys
from typing import Any

SIMPLE_OPERATORS: dict[type[ast.AST], Any] = {
    ast.Add: operator.add,
    ast.Sub: operator.sub,
    ast.Mult: operator.mul,
    ast.Div: operator.truediv,
    ast.Mod: operator.mod,
    ast.Pow: operator.pow,
}

UNARY_OPERATORS: dict[type[ast.AST], Any] = {
    ast.UAdd: operator.pos,
    ast.USub: operator.neg,
}

CONSTANTS: dict[str, float] = {
    "pi": math.pi,
    "e": math.e,
    "tau": math.tau,
}


def _make_trig_functions(angle_unit: str) -> dict[str, Any]:
    if angle_unit not in ("deg", "rad"):
        raise ValueError(f"Unsupported angle unit: {angle_unit}")

    def to_rad(x: float) -> float:
        return math.radians(x) if angle_unit == "deg" else x

    def from_rad(x: float) -> float:
        return math.degrees(x) if angle_unit == "deg" else x

    def safe_tan(x: float) -> float:
        if angle_unit == "deg" and abs((x - 90.0) % 180.0) < 1e-12:
            raise ValueError("tan is undefined at 90 + 180k degrees")
        rad = to_rad(x)
        val = math.tan(rad)
        if abs(val) > 1e15:
            raise ValueError("tan approaches infinity at this angle")
        return val

    def safe_factorial(x: float) -> int:
        if not float(x).is_integer() or x < 0:
            raise ValueError("factorial requires a non-negative integer")
        n = int(x)
        if n > 170:
            raise OverflowError("factorial input too large (max 170)")
        return math.factorial(n)

    def safe_cbrt(x: float) -> float:
        return math.copysign(abs(x) ** (1.0 / 3.0), x)

    return {
        "sin": lambda x: 0.0 if abs(math.sin(to_rad(x))) < 1e-15 else math.sin(to_rad(x)),
        "cos": lambda x: 0.0 if abs(math.cos(to_rad(x))) < 1e-15 else math.cos(to_rad(x)),
        "tan": safe_tan,
        "asin": lambda x: from_rad(math.asin(x)),
        "acos": lambda x: from_rad(math.acos(x)),
        "atan": lambda x: from_rad(math.atan(x)),
        "sinh": math.sinh,
        "cosh": math.cosh,
        "tanh": math.tanh,
        "log": math.log10,
        "log10": math.log10,
        "ln": math.log,
        "exp": math.exp,
        "sqrt": math.sqrt,
        "cbrt": safe_cbrt,
        "abs": abs,
        "factorial": safe_factorial,
        "pow": math.pow,
        "round": round,
    }


def _eval_node(
    node: ast.AST,
    mode: str,
    functions: dict[str, Any],
) -> float:
    if isinstance(node, ast.Expression):
        return _eval_node(node.body, mode, functions)

    if isinstance(node, ast.Constant):
        if isinstance(node.value, (int, float)) and not isinstance(node.value, bool):
            return float(node.value)
        raise ValueError("Only numeric constants are allowed")

    if isinstance(node, ast.UnaryOp):
        op_fn = UNARY_OPERATORS.get(type(node.op))
        if op_fn is None:
            raise ValueError(f"Unsupported unary operator: {type(node.op).__name__}")
        return float(op_fn(_eval_node(node.operand, mode, functions)))

    if isinstance(node, ast.BinOp):
        op_fn = SIMPLE_OPERATORS.get(type(node.op))
        if op_fn is None:
            raise ValueError(f"Unsupported operator: {type(node.op).__name__}")
        if mode == "simple" and isinstance(node.op, ast.Pow):
            raise ValueError("Exponentiation requires Scientific mode")
        left = _eval_node(node.left, mode, functions)
        right = _eval_node(node.right, mode, functions)
        if isinstance(node.op, (ast.Div, ast.Mod)) and right == 0:
            raise ZeroDivisionError("Cannot divide by zero")
        result = op_fn(left, right)
        if isinstance(result, complex):
            raise ValueError("Result is not a real number")
        return float(result)

    if isinstance(node, ast.Name):
        if mode != "scientific":
            raise ValueError(f"Constants like '{node.id}' require Scientific mode")
        if node.id in CONSTANTS:
            return CONSTANTS[node.id]
        raise ValueError(f"Unknown identifier: {node.id}")

    if isinstance(node, ast.Call):
        if mode != "scientific":
            raise ValueError("Functions require Scientific mode")
        if not isinstance(node.func, ast.Name):
            raise ValueError("Invalid function call")
        fn_name = node.func.id
        fn = functions.get(fn_name)
        if fn is None:
            raise ValueError(f"Unknown function: {fn_name}")
        if node.keywords:
            raise ValueError("Keyword arguments are not supported")
        args = [_eval_node(arg, mode, functions) for arg in node.args]
        result = fn(*args)
        if isinstance(result, complex):
            raise ValueError("Result is not a real number")
        return float(result)

    raise ValueError(f"Unsupported syntax: {type(node).__name__}")


def format_number(value: float) -> str:
    """Format floating-point output cleanly without trailing noise."""
    if math.isnan(value):
        raise ValueError("Result is undefined (NaN)")
    if math.isinf(value):
        raise OverflowError("Result exceeds finite range")
    if abs(value) < 1e-15:
        value = 0.0
    if abs(value) >= 1e12 or (0 < abs(value) < 1e-9):
        return f"{value:.10g}"
    rounded = round(value, 12)
    if rounded.is_integer():
        return str(int(rounded))
    text = f"{rounded:.12f}".rstrip("0").rstrip(".")
    return "0" if text == "-0" else text


def evaluate_expression(
    expression: str,
    mode: str = "simple",
    angle_unit: str = "deg",
) -> dict[str, Any]:
    """Safely evaluate a math expression in simple or scientific mode."""
    if mode not in ("simple", "scientific"):
        raise ValueError(f"Invalid mode '{mode}'. Choose 'simple' or 'scientific'.")
    cleaned = expression.strip()
    if not cleaned:
        raise ValueError("Expression cannot be empty")

    # Normalize common math glyphs for CLI & UI ergonomics
    normalized = (
        cleaned.replace("^", "**")
        .replace("×", "*")
        .replace("÷", "/")
        .replace("−", "-")
        .replace("π", "pi")
        .replace("√", "sqrt")
    )

    try:
        tree = ast.parse(normalized, mode="eval")
    except SyntaxError as exc:
        raise SyntaxError(f"Invalid syntax near '{cleaned}'") from exc

    functions = _make_trig_functions(angle_unit)
    value = _eval_node(tree, mode, functions)
    formatted = format_number(value)
    return {
        "ok": True,
        "expression": cleaned,
        "mode": mode,
        "angleUnit": angle_unit,
        "result": value,
        "formatted": formatted,
    }


def run_repl(mode: str, angle_unit: str) -> None:
    print(f"PyCalc ({mode} mode | angle={angle_unit}). Type 'mode simple', 'mode scientific', 'deg', 'rad', or 'quit'.")
    current_mode = mode
    current_angle = angle_unit
    while True:
        try:
            raw = input(f"pycalc [{current_mode}:{current_angle}]> ").strip()
        except (EOFError, KeyboardInterrupt):
            print("\nGoodbye.")
            break
        if not raw:
            continue
        lower = raw.lower()
        if lower in ("quit", "exit", "q"):
            break
        if lower == "mode simple":
            current_mode = "simple"
            print("Switched to simple mode.")
            continue
        if lower == "mode scientific":
            current_mode = "scientific"
            print("Switched to scientific mode.")
            continue
        if lower in ("deg", "rad"):
            current_angle = lower
            print(f"Angle unit set to {current_angle}.")
            continue
        try:
            res = evaluate_expression(raw, mode=current_mode, angle_unit=current_angle)
            print(f"= {res['formatted']}")
        except Exception as exc:
            print(f"Error: {exc}")


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Safe Simple & Scientific Python Calculator")
    parser.add_argument("--expr", type=str, help="Expression to evaluate")
    parser.add_argument("--mode", choices=["simple", "scientific"], default="simple")
    parser.add_argument("--angle", choices=["deg", "rad"], default="deg")
    parser.add_argument("--json", action="store_true", help="Emit JSON output")
    args = parser.parse_args(argv)

    if args.expr is not None:
        try:
            payload = evaluate_expression(args.expr, mode=args.mode, angle_unit=args.angle)
            if args.json:
                print(json.dumps(payload))
            else:
                print(payload["formatted"])
            return 0
        except Exception as exc:
            if args.json:
                print(json.dumps({"ok": False, "error": str(exc), "errorType": type(exc).__name__}))
            else:
                print(f"Error: {exc}", file=sys.stderr)
            return 1

    run_repl(args.mode, args.angle)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
