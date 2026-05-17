import { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, Text, Button, TextInput } from 'react-native';
import { io } from 'socket.io-client';

export default function HomeScreen() {
  const [isOnline, setIsOnline] = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [messages, setMessages] = useState({});
  const [chatMessages, setChatMessages] = useState({});
  const [userId] = useState(() => `user-${Date.now()}-${Math.random().toString(36).slice(2)}`);
  const socketRef = useRef(null);
  console.log("userid", userId);
  useEffect(() => {
    const socket = io("http://192.168.1.25:3000");
    socketRef.current = socket;
    socket.on("connect", () => {
      console.log("Connected to server");
      console.log("Socket id", socket.id)
    });

    socket.on("online_users", (userIds) => {
      console.log("Received online users:", userIds);
      setOnlineUsers(userIds);
      console.log("Online users updated:", userIds);
    })

    socket.on("receive_message", ({ from, message }) => {
      console.log("New Message from", from, ":", message);
      setChatMessages((prev) => ({
        ...prev,
        [from]: [...(prev[from] || []), message],
      }));
    });
    socket.on("disconnect", () => {
      console.log("Disconnected");
    });


    return () => {
      socket.disconnect();
    };

  }, [])

  const handlePress = () => {
    if (!socketRef.current) {
      console.warn("Socket not connected yet");
      return;
    }

    console.log("Button pressed");
    socketRef.current.emit("setUserOnline", {
      userId: userId,
    });
    console.log("Event emitted", userId);
    setIsOnline(true);
    console.log("setUserOnline event sent");
  };

  const handleSendMessage = (onlineUserId: any) => {
    if (!socketRef.current) {
      console.warn("Socket not connected yet");
      return;
    }

    const message = messages[onlineUserId];
    console.log("Sending message to", onlineUserId, ":", message);
    socketRef.current.emit("send_message", {
      to: onlineUserId,
      from: userId,
      message
    });
  };

  return (
    <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 32, justifyContent: 'center' }}>
      {onlineUsers.length > 0 && (
        <View style={{ flex: 1, padding: 8, marginBottom: 16 }}>
          {onlineUsers.map((onlineUser) => {
            if (onlineUser === userId)
              return null;

            return (
              <View key={onlineUser} style={{ borderWidth: 1, borderColor: 'red', padding: 16, marginBottom: 12 }}>
                <Text>{onlineUser} is online</Text>
                <TextInput
                  value={messages[onlineUser] || ''}
                  onChangeText={(text) => {
                    setMessages((prev) => ({
                      ...prev,
                      [onlineUser]: text
                    }));
                  }}
                  placeholder="Type a message" style={{ borderWidth: 1, borderColor: 'gray', padding: 8, marginVertical: 4 }} />
                <Button title="Send Message" onPress={() => handleSendMessage(onlineUser)} />
              </View>
            )
          })}
        </View>
      )}

      {Object.keys(chatMessages).length > 0 && (
        <View style={{ padding: 8, marginBottom: 16, borderWidth: 1, borderColor: 'blue' }}>
          <Text style={{ fontWeight: 'bold', marginBottom: 8 }}>Chat Messages</Text>
          {Object.entries(chatMessages).map(([from, messages]) => {
            if (from === userId) return null;
            return (
              <View key={from} style={{ marginBottom: 12 }}>
                <Text style={{ fontWeight: '600', marginBottom: 4 }}>{from}</Text>
                {messages.map((message, index) => (
                  <Text key={index} style={{ marginBottom: 2 }}>
                    {message}
                  </Text>
                ))}
              </View>
            )
          })}
        </View>
      )}

      <Text>Web Socket App</Text>
      <Button title={isOnline ? "You are online" : "Go Online"} onPress={handlePress} />
    </View>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 8,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: 'absolute',
  },
});



// exp://192.168.1.25:8081