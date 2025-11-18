import { useSelectedLayers } from 'canva-editor/hooks';
import { LayerSettings } from 'canva-editor/utils/settings';

const AppLayerSettings = () => {
    const { selectedLayerIds } = useSelectedLayers();
    return (
        <div
            css={{
                background: 'var(--surface)',
                borderBottom: '1px solid var(--border)',
                color: 'var(--text)',
                height: 50,
                overflow: 'auto',
                flexShrink: 0,
                '@media (max-width: 900px)': {
                    position: 'fixed',
                    bottom: 0,
                    left: 0,
                    right: 0,
                    background: 'var(--surface)',
                    display: selectedLayerIds.length > 0 ? 'flex' : 'none',
                    justifyContent: 'center',
                    zIndex: 11,
                    height: 65,
                },
            }}
        >
            <LayerSettings />
        </div>
    );
};

export default AppLayerSettings;
