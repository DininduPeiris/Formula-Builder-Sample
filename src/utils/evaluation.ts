import type { FormulaNode, Parameter } from '../types/formula';

export interface EvaluationResult {
  result: number | null;
  errors: string[];
}

export function evaluateFormula(
  node: FormulaNode | null,
  parameters: Parameter[]
): EvaluationResult {
  if (!node) {
    return { result: null, errors: [] };
  }

  const errors: string[] = [];

  function evaluate(currentNode: FormulaNode | null): number {
    if (!currentNode) {
      errors.push('Missing argument (empty node).');
      return NaN;
    }
    switch (currentNode.type) {
      case 'constant':
        return currentNode.value;

      case 'parameter': {
        const param = parameters.find((p) => p.name === currentNode.name);
        if (!param) {
          errors.push(`Parameter "${currentNode.name}" not found or undefined.`);
          return NaN;
        }
        return param.value;
      }

      case 'operator': {
        const { operator, children } = currentNode;
        if (operator === 'CEIL' || operator === 'FLOOR') {
          if (children.length !== 1) {
            errors.push(`Operator ${operator} expects 1 argument.`);
            return NaN;
          }
          const val = evaluate(children[0]);
          return operator === 'CEIL' ? Math.ceil(val) : Math.floor(val);
        } else {
          // Binary operators
          if (children.length !== 2) {
            errors.push(`Operator ${operator} expects 2 arguments.`);
            return NaN;
          }
          const left = evaluate(children[0]);
          const right = evaluate(children[1]);

          switch (operator) {
            case '+':
              return left + right;
            case '-':
              return left - right;
            case '*':
              return left * right;
            case '/':
              if (right === 0) {
                errors.push('Division by zero error.');
                return NaN;
              }
              return left / right;
            default:
              errors.push(`Unknown operator: ${operator}`);
              return NaN;
          }
        }
      }

      default:
        errors.push(`Unknown node type`);
        return NaN;
    }
  }

  const result = evaluate(node);
  return { result: Number.isNaN(result) ? null : result, errors };
}
