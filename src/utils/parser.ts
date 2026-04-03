import type { FormulaNode, OperatorType } from '../types/formula';
import { v4 as uuidv4 } from 'uuid';

export function astToString(node: FormulaNode | null): string {
  if (!node) return '';

  switch (node.type) {
    case 'constant':
      return node.value.toString();
    case 'parameter':
      return node.name;
    case 'operator': {
      if (node.operator === 'CEIL' || node.operator === 'FLOOR') {
        const childStr = node.children[0] ? astToString(node.children[0]) : '';
        return `${node.operator}(${childStr})`;
      } else {
        const left = node.children[0] ? astToString(node.children[0]) : '';
        const right = node.children[1] ? astToString(node.children[1]) : '';
        return `(${left} ${node.operator} ${right})`;
      }
    }
  }
}

class Token {
  type: 'NUMBER' | 'IDENTIFIER' | 'OPERATOR' | 'LPAREN' | 'RPAREN' | 'EOF';
  value: string;
  constructor(type: 'NUMBER' | 'IDENTIFIER' | 'OPERATOR' | 'LPAREN' | 'RPAREN' | 'EOF', value: string) {
    this.type = type;
    this.value = value;
  }
}

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let current = 0;
  
  while (current < input.length) {
    let char = input[current];
    
    if (/\s/.test(char)) {
      current++;
      continue;
    }
    
    if (char === '(') {
      tokens.push(new Token('LPAREN', char));
      current++;
      continue;
    }
    
    if (char === ')') {
      tokens.push(new Token('RPAREN', char));
      current++;
      continue;
    }
    
    if (['+', '-', '*', '/'].includes(char)) {
      tokens.push(new Token('OPERATOR', char));
      current++;
      continue;
    }
    
    if (/[0-9]/.test(char) || char === '.') {
      let value = '';
      while (current < input.length && (/[0-9]/.test(input[current]) || input[current] === '.')) {
        value += input[current];
        current++;
      }
      tokens.push(new Token('NUMBER', value));
      continue;
    }
    
    if (/[a-zA-Z_]/.test(char)) {
      let value = '';
      while (current < input.length && /[a-zA-Z_0-9]/.test(input[current])) {
        value += input[current];
        current++;
      }
      if (value === 'CEIL' || value === 'FLOOR') {
        tokens.push(new Token('IDENTIFIER', value));
      } else {
        tokens.push(new Token('IDENTIFIER', value));
      }
      continue;
    }
    
    throw new Error(`Invalid character: ${char}`);
  }
  
  tokens.push(new Token('EOF', ''));
  return tokens;
}

export function parseStringToAST(input: string): FormulaNode | null {
  if (!input.trim()) return null;

  let tokens: Token[];
  try {
    tokens = tokenize(input);
  } catch (e) {
    return null;
  }

  let current = 0;

  function eat(type: string) {
    if (tokens[current].type === type) {
      current++;
    } else {
      throw new Error(`Expected ${type}`);
    }
  }

  function factor(): FormulaNode {
    const token = tokens[current];
    
    if (token.type === 'NUMBER') {
      eat('NUMBER');
      return { id: uuidv4(), type: 'constant', value: parseFloat(token.value) };
    }
    
    if (token.type === 'IDENTIFIER') {
      if (token.value === 'CEIL' || token.value === 'FLOOR') {
        const op = token.value as OperatorType;
        eat('IDENTIFIER');
        eat('LPAREN');
        const exprNode = expression();
        eat('RPAREN');
        return {
          id: uuidv4(),
          type: 'operator',
          operator: op,
          children: [exprNode],
        };
      } else {
        eat('IDENTIFIER');
        return { id: uuidv4(), type: 'parameter', name: token.value };
      }
    }
    
    if (token.type === 'LPAREN') {
      eat('LPAREN');
      const exprNode = expression();
      eat('RPAREN');
      return exprNode;
    }
    
    throw new Error(`Unexpected token ${token.value}`);
  }

  function term(): FormulaNode {
    let node = factor();
    
    while (tokens[current].type === 'OPERATOR' && (tokens[current].value === '*' || tokens[current].value === '/')) {
      const op = tokens[current].value as OperatorType;
      eat('OPERATOR');
      const right = factor();
      node = {
        id: uuidv4(),
        type: 'operator',
        operator: op,
        children: [node, right],
      };
    }
    
    return node;
  }

  function expression(): FormulaNode {
    let node = term();
    
    while (tokens[current].type === 'OPERATOR' && (tokens[current].value === '+' || tokens[current].value === '-')) {
      const op = tokens[current].value as OperatorType;
      eat('OPERATOR');
      let right;
      try {
        right = term();
      } catch (e) {
        // Handle trailing operator gracefully maybe?
        throw e;
      }
      node = {
        id: uuidv4(),
        type: 'operator',
        operator: op,
        children: [node, right],
      };
    }
    
    return node;
  }

  try {
    const ast = expression();
    if (tokens[current].type !== 'EOF') {
     // Trailing characters exist which implies failure to parse everything properly
      return null;
    }
    return ast;
  } catch (e) {
    return null; // Silent fail for live editing
  }
}
