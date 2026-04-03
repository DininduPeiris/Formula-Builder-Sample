import React, { useState } from 'react';
import { useFormulaStore } from '../store/useFormulaStore';
import { Button, Input, List, InputNumber, Typography, Space, Divider } from 'antd';
import { PlusOutlined, DeleteOutlined, FunctionOutlined, SettingOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;

export const Sidebar: React.FC = () => {
  const { parameters, addParameter, updateParameter, removeParameter } = useFormulaStore();
  const [newParamName, setNewParamName] = useState('');
  const [newParamValue, setNewParamValue] = useState<number | null>(0);

  const handleAdd = () => {
    if (newParamName.trim() && newParamValue !== null) {
      addParameter(newParamName.trim(), newParamValue);
      setNewParamName('');
      setNewParamValue(0);
    }
  };

  return (
    <div style={{ width: 300, background: '#fafafa', borderRight: '1px solid #f0f0f0', display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{ padding: '20px 20px 10px 20px' }}>
        <Title level={4} style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
          <FunctionOutlined /> Formula Builder
        </Title>
        <Text type="secondary" style={{ fontSize: 12 }}>Visual & Text Expression Editor</Text>
      </div>
      <Divider style={{ margin: '10px 0' }} />
      
      <div style={{ padding: '10px 20px', flex: 1, overflowY: 'auto' }}>
        <Title level={5} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <SettingOutlined /> Parameters
        </Title>
        <Text type="secondary" style={{ fontSize: 12, display: 'block', marginBottom: 16 }}>
          Define variables to be used in your formula.
        </Text>
        
        <List
          size="small"
          dataSource={parameters}
          renderItem={(param) => (
            <List.Item
              actions={[
                <Button type="text" danger icon={<DeleteOutlined />} onClick={() => removeParameter(param.id)} />
              ]}
              style={{ background: '#fff', marginBottom: 8, borderRadius: 6, border: '1px solid #f0f0f0', padding: '8px 12px' }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', width: '100%', gap: 8 }}>
                <Input
                  size="small"
                  value={param.name}
                  onChange={(e) => updateParameter(param.id, e.target.value, param.value)}
                  placeholder="Name"
                  bordered={false}
                  style={{ fontWeight: 600, padding: 0 }}
                />
                <InputNumber
                  size="small"
                  value={param.value}
                  onChange={(val) => updateParameter(param.id, param.name, val || 0)}
                  style={{ width: '100%' }}
                />
              </div>
            </List.Item>
          )}
        />
        
        <div style={{ marginTop: 16, background: '#fff', padding: 12, borderRadius: 6, border: '1px dashed #d9d9d9' }}>
          <Space direction="vertical" style={{ width: '100%' }} size="small">
            <Input
              placeholder="New parameter name"
              value={newParamName}
              onChange={(e) => setNewParamName(e.target.value)}
              size="small"
            />
            <InputNumber
              placeholder="Sample value"
              value={newParamValue}
              onChange={setNewParamValue}
              style={{ width: '100%' }}
              size="small"
            />
            <Button
              type="dashed"
              block
              icon={<PlusOutlined />}
              onClick={handleAdd}
              disabled={!newParamName.trim() || newParamValue === null}
              size="small"
            >
              Add Parameter
            </Button>
          </Space>
        </div>
        
        <Divider />
        <Title level={5}>Available Operators</Title>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          {['+', '-', '*', '/', 'CEIL', 'FLOOR'].map((op) => (
            <div key={op} style={{ padding: '4px 12px', background: '#e6f4ff', color: '#1677ff', borderRadius: 4, fontWeight: 500, border: '1px solid #91caff' }}>
              {op}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
