import unittest
from calculator import evaluate_expression


class TestPythonCalculator(unittest.TestCase):
    def test_simple_arithmetic(self):
        self.assertEqual(evaluate_expression("7 * 8", mode="simple")["formatted"], "56")
        self.assertEqual(evaluate_expression("(12 + 8) / 4", mode="simple")["formatted"], "5")
        self.assertEqual(evaluate_expression("15 % 4", mode="simple")["formatted"], "3")
        self.assertEqual(evaluate_expression("-9 + 4.5", mode="simple")["formatted"], "-4.5")

    def test_simple_blocks_scientific_functions(self):
        with self.assertRaises(ValueError):
            evaluate_expression("sin(30)", mode="simple")
        with self.assertRaises(ValueError):
            evaluate_expression("2 ** 3", mode="simple")

    def test_scientific_trig_deg_and_rad(self):
        res_deg = evaluate_expression("sin(30)", mode="scientific", angle_unit="deg")
        self.assertEqual(res_deg["formatted"], "0.5")
        res_cos = evaluate_expression("cos(60)", mode="scientific", angle_unit="deg")
        self.assertEqual(res_cos["formatted"], "0.5")
        res_rad = evaluate_expression("sin(pi / 2)", mode="scientific", angle_unit="rad")
        self.assertEqual(res_rad["formatted"], "1")

    def test_scientific_functions_and_constants(self):
        self.assertEqual(evaluate_expression("sqrt(144)", mode="scientific")["formatted"], "12")
        self.assertEqual(evaluate_expression("log(1000)", mode="scientific")["formatted"], "3")
        self.assertEqual(evaluate_expression("ln(e)", mode="scientific")["formatted"], "1")
        self.assertEqual(evaluate_expression("factorial(5)", mode="scientific")["formatted"], "120")
        self.assertEqual(evaluate_expression("2 ^ 10", mode="scientific")["formatted"], "1024")
        self.assertEqual(evaluate_expression("cbrt(-27)", mode="scientific")["formatted"], "-3")

    def test_error_handling_and_safety(self):
        with self.assertRaises(ZeroDivisionError):
            evaluate_expression("10 / 0", mode="simple")
        with self.assertRaises(ValueError):
            evaluate_expression("__import__('os').system('ls')", mode="scientific")
        with self.assertRaises(ValueError):
            evaluate_expression("sqrt(-1)", mode="scientific")
        with self.assertRaises(ValueError):
            evaluate_expression("tan(90)", mode="scientific", angle_unit="deg")


if __name__ == "__main__":
    unittest.main()
