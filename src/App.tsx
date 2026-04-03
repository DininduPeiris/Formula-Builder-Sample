import { ConfigProvider, Switch, Layout, Space, Typography, theme } from 'antd';
import { Sidebar } from './components/Sidebar';
import { PreviewPanel } from './components/PreviewPanel';
import { VisualTreeViewer } from './components/VisualTreeViewer';
import { TextEditor } from './components/TextEditor';
import { useFormulaStore } from './store/useFormulaStore';

const { Content } = Layout;
const { Text } = Typography;

export default function App() {
  const { isVisualMode, toggleMode } = useFormulaStore();

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#722ed1',
          borderRadius: 8,
          fontFamily: "'Inter', sans-serif",
          colorBgContainer: '#ffffff',
          colorBgElevated: '#ffffff',
        },
        algorithm: theme.defaultAlgorithm,
      }}
    >
      <Layout style={{ height: '100vh', display: 'flex', flexDirection: 'row', overflow: 'hidden' }}>
        <Sidebar />
        
        <Layout style={{ flex: 1, display: 'flex', flexDirection: 'column', background: 'transparent' }}>
          {/* Top Bar for Mode Toggle */}
          <div style={{ 
            padding: '16px 24px', 
            background: '#fff', 
            borderBottom: '1px solid #f0f0f0',
            display: 'flex',
            justifyContent: 'flex-end',
            alignItems: 'center',
            boxShadow: '0 1px 2px rgba(0,0,0,0.03)'
          }}>
            <Space>
              <Text strong style={{ color: isVisualMode ? '#722ed1' : '#888' }}>Visual Builder</Text>
              <Switch checked={!isVisualMode} onChange={toggleMode} />
              <Text strong style={{ color: !isVisualMode ? '#722ed1' : '#888' }}>Text Editor</Text>
            </Space>
          </div>

          {/* Main Workspace Area */}
          <Content style={{ 
            flex: 1, 
            overflow: 'hidden', 
            background: 'linear-gradient(135deg, #f5f7fa 0%, #e8ecf4 100%)',
            position: 'relative'
          }}>
            {isVisualMode ? <VisualTreeViewer /> : <TextEditor />}
          </Content>

          {/* Bottom Preview Area */}
          <PreviewPanel />
        </Layout>
      </Layout>
    </ConfigProvider>
  );
}
