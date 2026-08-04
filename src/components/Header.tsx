import type { FC } from 'react';
import {
  ActionIcon,
  AppShell,
  Burger,
  Button,
  List,
  Modal,
  Text,
  Title,
  useMantineTheme,
} from '@mantine/core';
import { useDisclosure } from '@mantine/hooks';
import { IconDownload, IconShare2, IconSquarePlus } from '@tabler/icons-react';
import styles from './Header.module.css';
import { usePwaInstall } from '../hooks/usePwaInstall';

type HeaderProps = {
  opened: boolean;
  setOpened: (newState: boolean) => void;
};

const title = (
  <Title order={1} className={styles.title}>
    たてツイート
  </Title>
);

const Header: FC<HeaderProps> = ({ opened, setOpened }) => {
  const theme = useMantineTheme();
  const { canInstall, showIOSGuide, promptInstall } = usePwaInstall();
  const [iosModalOpened, iosModal] = useDisclosure(false);

  // Chromium はネイティブのインストールダイアログ、iOS は手動手順モーダルを表示
  const install = canInstall
    ? { onClick: promptInstall, title: 'アプリとしてインストール' }
    : showIOSGuide
      ? { onClick: iosModal.open, title: 'ホーム画面に追加する方法' }
      : null;

  return (
    <>
      <AppShell.Header p="md">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            height: '100%',
          }}
        >
          <Burger
            opened={opened}
            onClick={() => setOpened(!opened)}
            size="sm"
            color={theme.colors.gray[6]}
            mr="xl"
            title="メニューを開く"
            className={styles.burgerVisible}
          />
          {title}
          {install && (
            <>
              {/* モバイルはアイコンのみ、sm 以上はラベル付きボタン */}
              <ActionIcon
                onClick={install.onClick}
                variant="light"
                size="lg"
                ml="auto"
                hiddenFrom="sm"
                title={install.title}
                aria-label={install.title}
              >
                <IconDownload size={20} />
              </ActionIcon>
              <Button
                onClick={install.onClick}
                leftSection={<IconDownload size={18} />}
                variant="light"
                size="xs"
                ml="auto"
                visibleFrom="sm"
                title={install.title}
              >
                インストール
              </Button>
            </>
          )}
        </div>
      </AppShell.Header>

      <Modal
        opened={iosModalOpened}
        onClose={iosModal.close}
        title="ホーム画面に追加"
        centered
      >
        <Text size="sm" mb="md">
          Safari でこのアプリをホーム画面に追加すると、アプリのように使えます。
        </Text>
        <List type="ordered" spacing="sm" size="sm">
          <List.Item icon={<IconShare2 size={18} />}>
            画面下の「共有」ボタンをタップします。
          </List.Item>
          <List.Item icon={<IconSquarePlus size={18} />}>
            メニューから「ホーム画面に追加」を選びます。
          </List.Item>
          <List.Item>右上の「追加」をタップして完了です。</List.Item>
        </List>
      </Modal>
    </>
  );
};

export default Header;
