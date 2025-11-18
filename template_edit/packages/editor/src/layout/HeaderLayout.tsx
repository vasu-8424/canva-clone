import { forwardRef, ForwardRefRenderFunction, useState } from 'react';
import { useEditor } from 'canva-editor/hooks';
import EditInlineInput from 'canva-editor/components/EditInlineInput';
import SettingDivider from 'canva-editor/utils/settings/components/SettingDivider';
import EditorButton from 'canva-editor/components/EditorButton';
import NextIcon from 'canva-editor/icons/NextIcon';
import BackIcon from 'canva-editor/icons/BackIcon';
import SyncedIcon from 'canva-editor/icons/SyncedIcon';
import HeaderFileMenu from './sidebar/components/HeaderFileMenu';
import SyncingIcon from 'canva-editor/icons/SyncingIcon';
import useMobileDetect from 'canva-editor/hooks/useMobileDetect';
import styled from '@emotion/styled';
import ExportIcon from 'canva-editor/icons/ExportIcon';

const Button = styled('button')`
  display: flex;
  align-items: center;
  line-height: 1;
  padding: 8px 10px;
  border-radius: 8px;
  cursor: pointer;
  background: var(--surface);
  color: var(--text);
  border: 1px solid var(--border);
  box-shadow: none;
  transition: background-color 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
  &:hover {
    background: #f9fafb;
    border-color: var(--border);
    box-shadow: var(--shadow-sm);
  }
`;

interface HeaderLayoutProps {
  logoUrl?: string;
  designName: string;
  saving: boolean;
  onChanges: (str: string) => void;
}
const HeaderLayout: ForwardRefRenderFunction<
  HTMLDivElement,
  HeaderLayoutProps
> = ({ logoUrl, designName, saving, onChanges }, ref) => {
  const [name, setName] = useState(designName);
  const { actions, query } = useEditor();
  const isMobile = useMobileDetect();
  return (
    <div
      ref={ref}
      css={{
        background: 'var(--surface)',
        color: 'var(--text)',
        borderBottom: '1px solid var(--border)',
        boxShadow: 'var(--shadow-sm)',
        padding: '12px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        zIndex: 31,
        '@media (max-width: 900px)': {
          padding: 12,
        },
      }}
    >
      {!isMobile && (
        <div
          css={{
            fontSize: 36,
          }}
        >
            <img
              src={logoUrl || '/logo.svg'}
              css={{
                height: 40,
              }}
            />
        </div>
      )}
      <div css={{ marginRight: 'auto' }}>
        <div css={{ margin: isMobile ? '0 16px 0 0' : '0 16px' }}>
          <HeaderFileMenu designName={name} />
        </div>
      </div>
      <div
        css={{ display: 'flex', alignItems: 'center', verticalAlign: 'middle' }}
      >
        <div css={{ display: 'flex', alignItems: 'center', columnGap: 15 }}>
          <EditInlineInput
            text={name}
            placeholder='Untitled design'
            autoRow={false}
            styles={{
              placeholderColor: 'var(--muted)',
            }}
            onSetText={(newText) => {
              setName(newText);
              if (name !== newText) {
                onChanges(newText);
                actions.setName(newText);
              }
            }}
            handleStyle={(isFocus) => {
              return {
                color: 'var(--text)',
                borderRadius: 6,
                padding: 8,
                minHeight: 18,
                minWidth: 18,
                border: `1px solid ${isFocus ? 'var(--border)' : 'transparent'}`,
                ':hover': {
                  border: '1px solid var(--border)',
                },
              };
            }}
            inputCss={{
              borderBottomColor: 'transparent',
              backgroundColor: 'transparent',
            }}
          />
          <div css={{ color: 'var(--muted)' }}>
            {saving ? <SyncingIcon /> : <SyncedIcon />}
          </div>
        </div>
        <div
          css={{
            margin: '0 16px',
          }}
        >
          <SettingDivider background='var(--border)' />
        </div>
        <div css={{ display: 'flex', columnGap: 15 }}>
          <EditorButton
            onClick={actions.history.undo}
            disabled={!query.history.canUndo()}
            styles={{
              disabledColor: 'var(--muted)',
              color: 'var(--text)',
            }}
            tooltip='Undo'
          >
            <BackIcon />
          </EditorButton>
          <EditorButton
            onClick={actions.history.redo}
            disabled={!query.history.canRedo()}
            styles={{
              disabledColor: 'var(--muted)',
              color: 'var(--text)',
            }}
            tooltip='Redo'
          >
            <NextIcon />
          </EditorButton>
        </div>
        {!isMobile && (
          <>
            <div
              css={{
                margin: '0 16px',
              }}
            >
              <SettingDivider background='var(--border)' />
            </div>
            <Button onClick={() => {
              actions.fireDownloadPNGCmd(0);
            }}>
              <div css={{ fontSize: 20 }}>
                <ExportIcon />
              </div>{' '}
              <span css={{ marginRight: 4, marginLeft: 4 }}>Export</span>
            </Button>
          </>
        )}
      </div>
    </div>
  );
};

export default forwardRef(HeaderLayout);
