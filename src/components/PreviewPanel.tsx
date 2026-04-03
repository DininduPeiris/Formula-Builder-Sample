import React from 'react';
import { useFormulaStore } from '../store/useFormulaStore';
import { Button, Alert, Card, Space, Popconfirm, message, Typography } from 'antd';
import { evaluateFormula } from '../utils/evaluation';
import { CodeOutlined, ImportOutlined, ExportOutlined, DeleteOutlined } from '@ant-design/icons';

const { Text, Title } = Typography;

export const PreviewPanel: React.FC = () => {
  const { formula, parameters, setFormulaState } = useFormulaStore();
  const evaluation = evaluateFormula(formula.rootNode, parameters);

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(formula, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `${formula.name}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    message.success('Formula exported successfully');
  };

  const handleImport = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'application/json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const json = JSON.parse(event.target?.result as string);
          if (json.id && json.rootNode !== undefined) {
             setFormulaState(json);
             message.success('Formula imported successfully');
          } else {
             message.error('Invalid formula JSON structure');
          }
        } catch (err) {
          message.error('Failed to parse JSON file');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const handleClear = () => {
    setFormulaState({ ...formula, rootNode: null });
  };

  return (
    <Card 
      title={<Space><CodeOutlined /> <span>Live Preview</span></Space>} 
      bordered={false}
      style={{ borderTop: '1px solid #f0f0f0', borderRadius: 0, flexShrink: 0 }}
      extra={
        <Space>
          <Button icon={<ImportOutlined />} onClick={handleImport} size="small">Import</Button>
          <Button icon={<ExportOutlined />} onClick={handleExport} size="small">Export</Button>
          <Popconfirm title="Clear formula?" onConfirm={handleClear}>
            <Button danger icon={<DeleteOutlined />} size="small">Clear</Button>
          </Popconfirm>
        </Space>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {evaluation.errors.length > 0 ? (
          <Alert
            message="Validation Errors"
            description={
              <ul style={{ paddingLeft: 20, margin: 0 }}>
                {evaluation.errors.map((err, i) => <li key={i}>{err}</li>)}
              </ul>
            }
            type="error"
            showIcon
          />
        ) : (
          <Alert message="Valid Formula" type="success" showIcon />
        )}
        
        <div style={{ background: '#f5f5f5', padding: '16px 24px', borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text type="secondary">Evaluation Result:</Text>
          <Title level={2} style={{ margin: 0, color: evaluation.result !== null ? '#1677ff' : '#000' }}>
            {evaluation.result !== null ? evaluation.result : '-'}
          </Title>
        </div>
      </div>
    </Card>
  );
};
