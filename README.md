# OptiMath Simplex Solver

A browser-based learning tool for solving linear programming maximization problems with the Simplex Method.

## Updated features

- Maximization only; the minimization option has been removed.
- Supports two or more decision variables (X1, X2, X3, ...) and multiple constraints.
- Accepts whole numbers, decimals, and fractions as input.
- Uses exact rational arithmetic internally and displays calculated values as fractions (no rounded decimal tableau values).
- Shows the pivot column, pivot row, and pivot element clearly.
- Shows the normalized pivot row, every row-elimination operation, and the updated tableau at each iteration.
- Includes a two-variable constraint-boundary graph.
- Automatically assumes all decision variables are non-negative.
- Includes lessons, practice, and a responsive interface.

## Input format

Enter objective coefficients separated by commas. For example, `3, 5, 2` means `Max Z = 3X1 + 5X2 + 2X3`. Enter each constraint's coefficients in the same order, followed by its relation (`<=`, `>=`, or `=`) and right-hand-side value. Fractions such as `1/2` are accepted.

## Run locally

1. Extract the ZIP file.
2. Open the `QM_FINAL` folder in Visual Studio Code.
3. Open `index.html` in a browser or use VS Code Live Server.
4. Open Calculator and enter a maximization problem.

No build step or external library is required.

## Important notes

This is an educational primal-simplex implementation. The two-variable graph draws constraint boundary lines; it is not a shaded feasible-region plot. The solver reports infeasible or unbounded models where detected. Always compare classroom examples with your instructor's expected tableau conventions.
