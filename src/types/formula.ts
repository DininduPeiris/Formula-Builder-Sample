export type OperatorType = '+' | '-' | '*' | '/' | 'CEIL' | 'FLOOR';

export interface BaseNode {
  id: string;
}

export interface OperatorNode extends BaseNode {
  type: 'operator';
  operator: OperatorType;
  children: (FormulaNode | null)[];
}

export interface ConstantNode extends BaseNode {
  type: 'constant';
  value: number;
}

export interface ParameterNode extends BaseNode {
  type: 'parameter';
  name: string;
}

export type FormulaNode = OperatorNode | ConstantNode | ParameterNode;

export interface Parameter {
  id: string;
  name: string;
  value: number;
}

export interface Formula {
  id: string;
  name: string;
  rootNode: FormulaNode | null;
}
