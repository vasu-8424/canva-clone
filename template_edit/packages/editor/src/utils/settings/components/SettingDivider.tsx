import { FC } from 'react';

interface Props {
  background?: string;
}
const SettingDivider: FC<Props> = ({ background = 'var(--border)' }) => {
  return (
    <div
      css={{
        height: 24,
        width: 1,
        background,
      }}
    />
  );
};

export default SettingDivider;
