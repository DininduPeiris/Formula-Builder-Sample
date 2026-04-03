import { useState, useEffect } from 'react';
import { Input, Alert } from 'antd';
import { useFormulaStore } from '../store/useFormulaStore';
import { astToString, parseStringToAST } from '../utils/parser';

export const TextEditor: React.FC = () => {
  const { formula, setRootNode } = useFormulaStore();
  const [text, setText] = useState(() => astToString(formula.rootNode));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setText(astToString(formula.rootNode));
    setError(null);
  }, [formula.rootNode]);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    
    if (e.target.value.trim() === '') {
      setRootNode(null);
      setError(null);
      return;
    }

    try {
      const ast = parseStringToAST(e.target.value);
      if (ast) {
        setRootNode(ast);
        setError(null);
      } else {
        setError('Syntax Error: Invalid formula structure or incomplete expression.');
      }
    } catch (err: any) {
      setError(`Syntax Error: ${err.message}`);
    }
  };

  return (
    <div style={{ padding: 24, height: '100%', display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div style={{ paddingBottom: 8 }}>
        <h2 style={{ margin: 0 }}>Text Editor</h2>
        <span style={{ color: '#888' }}>
          Type your mathematical expression. It will automatically update the visual tree. e.g., <code>(rate * area) + CEIL(10.5)</code>
        </span>
      </div>
      
      <Input.TextArea
        value={text}
        onChange={handleChange}
        style={{
          flex: 1,
          fontFamily: 'monospace',
          fontSize: 16,
          padding: 16,
          borderRadius: 8,
          resize: 'none',
          boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.02)'
        }}
        placeholder="Enter expression..."
      />

      {error && (
        <Alert
          type="error"
          message={error}
          showIcon
        />
      )}
    </div>
  );
};
