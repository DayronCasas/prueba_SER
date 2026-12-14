import { StatusBar } from "expo-status-bar";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  FlatList,
  Keyboard,
  Platform,
  StyleSheet,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { EmptyState, LoadErrorState, LoadingBlock } from "@/src/components/common";
import { ChatComposer } from "@/src/components/ui/chat/chat-composer";
import { ChatDateDivider } from "@/src/components/ui/chat/chat-date-divider";
import { ChatHeader } from "@/src/components/ui/chat/chat-header";
import { ChatMessageBubble } from "@/src/components/ui/chat/chat-message-bubble";
import { buildChatList, type ChatListItem, validateChatText } from "@/src/components/ui/chat/chat-utils";
import { Theme } from "@/src/constants/theme";
import { useIncidentChat } from "@/src/hooks/use-incident-chat";

type ChatScreenProps = {
  incidentId: string;
  alertId: string;
  onBack?: () => void;
};

export default function ChatScreen({ incidentId, alertId, onBack }: ChatScreenProps) {
  const insets = useSafeAreaInsets();
  const [inputText, setInputText] = useState("");
  const [inputError, setInputError] = useState<string | null>(null);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const flatListRef = useRef<FlatList<ChatListItem>>(null);

  const scrollToEnd = useCallback(() => {
    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  }, []);

  const { messages, loading, error, reload, sendText, handleCamera, handleGallery, retryText, retryMedia } =
    useIncidentChat(incidentId, alertId, scrollToEnd);

  const chatItems = useMemo(() => buildChatList(messages), [messages]);

  useEffect(() => {
    const showEvent = Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";
    const hideEvent = Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSub = Keyboard.addListener(showEvent, (event) => {
      setKeyboardOpen(true);
      setKeyboardHeight(event.endCoordinates.height);
      scrollToEnd();
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardOpen(false);
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [scrollToEnd]);

  const sendMessage = async () => {
    const text = inputText.trim();
    if (!text || !incidentId) return;

    const error = validateChatText(text);
    if (error) {
      setInputError(error);
      return;
    }

    setInputError(null);
    setInputText("");
    Keyboard.dismiss();

    await sendText(text);
  };

  const renderItem = useCallback(
    ({ item }: { item: ChatListItem }) => {
      if (item.type === "date") {
        return <ChatDateDivider label={item.label} />;
      }

      return (
        <ChatMessageBubble
          item={item.message}
          onRetryImage={(id, uri) => retryMedia(id, uri, "IMAGEN")}
          onRetryText={retryText}
          onRetryVideo={(id, uri) => retryMedia(id, uri, "VIDEO")}
        />
      );
    },
    [retryMedia, retryText],
  );

  const composerBottomPad = keyboardOpen ? 8 : Math.max(insets.bottom, Theme.spacing.sm);

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar backgroundColor="transparent" style="dark" translucent />
      <ChatHeader messageCount={messages.length} onBack={onBack} />

      <View
        style={[
          styles.flex,
          Platform.OS === "ios" && keyboardOpen ? { paddingBottom: keyboardHeight } : null,
        ]}
      >
        <FlatList
          ref={flatListRef}
          style={styles.list}
          contentContainerStyle={[
            styles.messagesList,
            chatItems.length === 0 && styles.messagesListEmpty,
          ]}
          data={chatItems}
          keyboardDismissMode="interactive"
          keyboardShouldPersistTaps="handled"
          keyExtractor={(item) => item.id}
          ListEmptyComponent={
            loading ? (
              <LoadingBlock rows={4} />
            ) : error ? null : (
              <EmptyState
                description="Envía un mensaje, foto o video para coordinar con la entidad asignada a tu incidente."
                icon="chatbubbles-outline"
                iconBg={Theme.colors.primarySoft}
                iconColor={Theme.colors.primary}
                title="Inicia la conversación"
              />
            )
          }
          ListHeaderComponent={error ? <LoadErrorState error={error} onRetry={reload} /> : null}
          onContentSizeChange={scrollToEnd}
          onLayout={scrollToEnd}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
        />

        <ChatComposer
          bottomInset={composerBottomPad}
          error={inputError}
          onCamera={handleCamera}
          onChangeText={(value) => {
            setInputText(value);
            if (inputError) setInputError(null);
          }}
          onGallery={handleGallery}
          onSend={sendMessage}
          value={inputText}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  list: { flex: 1 },
  container: {
    backgroundColor: Theme.colors.background,
    flex: 1,
  },
  messagesList: {
    gap: 10,
    paddingBottom: Theme.spacing.sm,
    paddingHorizontal: Theme.layout.screenGutter,
    paddingTop: Theme.spacing.sm,
  },
  messagesListEmpty: {
    flexGrow: 1,
    justifyContent: "center",
    paddingHorizontal: Theme.spacing.lg,
  },
});
