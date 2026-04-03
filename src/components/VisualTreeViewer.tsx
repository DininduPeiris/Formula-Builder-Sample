import { v4 as uuidv4 } from 'uuid';
import type { FormulaNode, OperatorType } from '../types/formula';
import { useFormulaStore } from '../store/useFormulaStore';
import { Dropdown, Typography } from 'antd';
import type { MenuProps } from 'antd';
import { PlusOutlined, DeleteOutlined } from '@ant-design/icons';

const { Text } = Typography;

interface NodeProps {
  node: FormulaNode | null;
  parentId?: string;
  childIndex?: number;
}

export const NodeView: React.FC<NodeProps> = ({ node, parentId, childIndex }) => {
  const { parameters, updateNode, setRootNode, formula } = useFormulaStore();

  const handleInsert = (selectedType: string, value?: any) => {
    let newNode: FormulaNode;
    
    if (selectedType === 'operator') {
       newNode = { id: uuidv4(), type: 'operator', operator: value as OperatorType, children: [] };
       // Padding for empty children if known sizes
       const numChildren = value === 'CEIL' || value === 'FLOOR' ? 1 : 2;
       newNode.children = Array(numChildren).fill(null);
    } else if (selectedType === 'parameter') {
       newNode = { id: uuidv4(), type: 'parameter', name: value };
    } else {
       newNode = { id: uuidv4(), type: 'constant', value: 0 };
    }

    if (!parentId) {
      setRootNode(newNode);
    } else {
      // Find parent to duplicate its children array 
      const findParent = (root: FormulaNode, id: string): FormulaNode | null => {
        if (root.id === id) return root;
        if (root.type === 'operator') {
          for (const child of root.children) {
            if (child) {
               const found = findParent(child, id);
               if (found) return found;
            }
          }
        }
        return null;
      };
      
      const parent = formula.rootNode ? findParent(formula.rootNode, parentId) : null;
      if (parent && parent.type === 'operator') {
         const newChildren = [...parent.children];
         newChildren[childIndex!] = newNode;
         updateNode(parentId, { children: newChildren });
      }
    }
  };

  const handleRemove = () => {
    if (!parentId) {
       setRootNode(null);
    } else {
      const findParent = (root: FormulaNode, id: string): FormulaNode | null => {
        if (root.id === id) return root;
        if (root.type === 'operator') {
          for (const child of root.children) {
            if (child) {
               const found = findParent(child, id);
               if (found) return found;
            }
          }
        }
        return null;
      };
      const parent = formula.rootNode ? findParent(formula.rootNode, parentId) : null;
      if (parent && parent.type === 'operator') {
         const newChildren = [...parent.children];
         newChildren[childIndex!] = null;
         updateNode(parentId, { children: newChildren });
      }
    }
  };

  const handleChangeConstant = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (node && node.type === 'constant') {
      const val = parseFloat(e.target.value);
      updateNode(node.id, { value: isNaN(val) ? 0 : val });
    }
  };

  const menuItems: MenuProps['items'] = [
    {
      key: 'operators',
      label: 'Operators',
      children: ['+', '-', '*', '/', 'CEIL', 'FLOOR'].map(op => ({
        key: `op-${op}`,
        label: op,
        onClick: () => handleInsert('operator', op)
      }))
    },
    {
      key: 'parameters',
      label: 'Parameters',
      children: parameters.map(p => ({
        key: `param-${p.id}`,
        label: p.name,
        onClick: () => handleInsert('parameter', p.name)
      }))
    },
    {
      key: 'constant',
      label: 'Constant',
      onClick: () => handleInsert('constant')
    }
  ];

  if (!node) {
    return (
      <Dropdown menu={{ items: menuItems }} trigger={['click']}>
        <div style={{
          width: 120, height: 40, border: '1px dashed #d9d9d9', borderRadius: 6,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', background: '#fafafa', color: '#bfbfbf', transition: 'all 0.3s'
        }} className="empty-node">
          <PlusOutlined /> Add
        </div>
      </Dropdown>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', position: 'relative' }}>
      <div 
        style={{
          padding: '8px 16px',
          borderRadius: 8,
          background: node.type === 'operator' ? '#e6f4ff' : node.type === 'parameter' ? '#f6ffed' : '#fff0f6',
          border: `1px solid ${node.type === 'operator' ? '#91caff' : node.type === 'parameter' ? '#b7eb8f' : '#ffadd2'}`,
          display: 'flex', alignItems: 'center', gap: 12,
          minWidth: 100, justifyContent: 'center',
          boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
        }}
      >
        {node.type === 'operator' && <Text strong style={{ color: '#1677ff', fontSize: 16 }}>{node.operator}</Text>}
        {node.type === 'parameter' && <Text strong style={{ color: '#52c41a' }}>{node.name}</Text>}
        {node.type === 'constant' && (
           <input 
             type="number" 
             value={node.value.toString()} 
             onChange={handleChangeConstant}
             style={{ width: 60, border: 'none', borderBottom: '1px solid #d9d9d9', background: 'transparent', textAlign: 'center', outline: 'none' }}
           />
        )}
        
        <DeleteOutlined 
          style={{ color: '#ff4d4f', cursor: 'pointer', fontSize: 12 }} 
          onClick={handleRemove}
        />
      </div>

      {node.type === 'operator' && (
        <div style={{ display: 'flex', paddingTop: 20, gap: 40, position: 'relative' }}>
          {/* Visual line connecting parent to children container */}
          <div style={{ position: 'absolute', top: 0, left: '50%', width: 1, height: 20, background: '#d9d9d9' }} />
          
          {/* Horizontal line over children */}
          {node.children.length > 1 && (
             <div style={{ position: 'absolute', top: 20, left: '25%', width: '50%', height: 1, background: '#d9d9d9' }} />
          )}

          {node.children.map((child, idx) => (
             <div key={idx} style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {/* Vertical line per child */}
                <div style={{ width: 1, height: 20, background: '#d9d9d9', marginBottom: 0 }} />
                <NodeView node={child} parentId={node.id} childIndex={idx} />
             </div>
          ))}
        </div>
      )}
    </div>
  );
};

export const VisualTreeViewer: React.FC = () => {
  const { formula } = useFormulaStore();

  return (
    <div style={{ padding: 24, height: '100%', overflow: 'auto', display: 'flex', flexDirection: 'column' }}>
       <div style={{ paddingBottom: 24 }}>
          <h2 style={{ margin: 0 }}>Visual Builder</h2>
          <span style={{ color: '#888' }}>Construct your expression tree by clicking on nodes.</span>
       </div>
       <div style={{ flex: 1, display: 'flex', justifyContent: 'center', paddingTop: 20 }}>
          <NodeView node={formula.rootNode} />
       </div>
       <style>{`
         .empty-node:hover {
           border-color: #1677ff !important;
           color: #1677ff !important;
         }
       `}</style>
    </div>
  );
};
