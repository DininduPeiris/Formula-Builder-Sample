import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';
import type { FormulaNode, Parameter, Formula } from '../types/formula';

interface FormulaStore {
  formula: Formula;
  parameters: Parameter[];
  isVisualMode: boolean;

  // Actions
  setFormulaState: (formula: Formula) => void;
  setRootNode: (node: FormulaNode | null) => void;
  updateNode: (nodeId: string, updates: Partial<FormulaNode>) => void;
  addParameter: (name: string, value: number) => void;
  updateParameter: (id: string, name: string, value: number) => void;
  removeParameter: (id: string) => void;
  toggleMode: () => void;
}

const updateNodeRecursively = (
  root: FormulaNode | null,
  nodeId: string,
  updates: Partial<FormulaNode>
): FormulaNode | null => {
  if (!root) return null;
  if (root.id === nodeId) {
    return { ...root, ...updates } as FormulaNode;
  }
  if (root.type === 'operator') {
    return {
      ...root,
      children: root.children.map((child) =>
        updateNodeRecursively(child, nodeId, updates)
      ),
    } as FormulaNode;
  }
  return root;
};

export const useFormulaStore = create<FormulaStore>((set) => ({
  formula: { id: uuidv4(), name: 'Untitled Formula', rootNode: null },
  parameters: [
    { id: uuidv4(), name: 'area', value: 100 },
    { id: uuidv4(), name: 'rate', value: 15 },
  ],
  isVisualMode: true,

  setFormulaState: (formula) => set({ formula }),

  setRootNode: (node) =>
    set((state) => ({ formula: { ...state.formula, rootNode: node } })),

  updateNode: (nodeId, updates) =>
    set((state) => {
      if (!state.formula.rootNode) return state;
      return {
        formula: {
          ...state.formula,
          rootNode: updateNodeRecursively(state.formula.rootNode, nodeId, updates),
        },
      };
    }),

  addParameter: (name, value) =>
    set((state) => ({
      parameters: [...state.parameters, { id: uuidv4(), name, value }],
    })),

  updateParameter: (id, name, value) =>
    set((state) => ({
      parameters: state.parameters.map((p) =>
        p.id === id ? { ...p, name, value } : p
      ),
    })),

  removeParameter: (id) =>
    set((state) => ({
      parameters: state.parameters.filter((p) => p.id !== id),
    })),

  toggleMode: () => set((state) => ({ isVisualMode: !state.isVisualMode })),
}));
