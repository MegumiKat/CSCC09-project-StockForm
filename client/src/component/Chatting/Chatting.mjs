import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../SocketContext.mjs';
import axios from 'axios';
import './Chatting.css';

const Chatting = ({ currentUser, friend }) => {
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState('');
    const socket = useSocket();
    const messagesEndRef = useRef(null);

    const API_BASE_URL = process.env.REACT_APP_API_BASE_URL;

    // Map emails to user data
    const userMap = {
        [currentUser.email]: {
            avatar: currentUser.avatar,
            userName: currentUser.userName,
        },
        [friend.email]: {
            avatar: friend.avatar,
            userName: friend.userName,
        },
    };

    useEffect(() => {
        fetchMessages();

        const handleReceiveMessage = (message) => {
            // console.log('Received message:', message);
            if (
                message.sender === friend.email || message.sender === currentUser.email
            ) {
                setMessages((prev) => [...prev, message]);
                // console.log('Message added to chat window:', message);
            }
        };

        if (socket) {
            // Attach the listener for incoming messages
            socket.on('receive_message', handleReceiveMessage);
        }

        return () => {
            if (socket) {
                // Clean up the listener on unmount or dependency change
                socket.off('receive_message', handleReceiveMessage);
            }
        };
    }, [socket, friend, currentUser]); // Re-run when socket, friend, or currentUser changes

    useEffect(() => {
        // Scroll to the bottom whenever messages change
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const fetchMessages = async () => {
        try {
            const response = await axios.get(
                `${API_BASE_URL}/messages/history?sender=${currentUser.email}&receiver=${friend.email}`,
                { withCredentials: true }
            );
            setMessages(response.data.data);
        } catch (err) {
            console.error('Error fetching messages:', err);
        }
    };

    const sendMessage = () => {
        if (input.trim() === '') return;

        const messageData = {
            sender: currentUser.email,
            receiver: friend.email,
            content: input,
        };

        // Emit the message to the server
        socket.emit('send_message', messageData);

        setInput('');
    };

    return (
        <div className="chatting-container">
            <div className="chat-header">
                <h3>Chat with {friend.userName}</h3>
            </div>
            <div className="chat-messages">
                {messages.map((msg, index) => {
                    const isCurrentUser = msg.sender === currentUser.email;
                    const user = userMap[msg.sender];
                    if (!user) {
                        return null; // Skip rendering this message
                    }
                    
                    return (
                        <div
                            key={index}
                            className={`message ${isCurrentUser ? 'sent' : 'received'}`}
                        >
                            <div className="avatar-wrapper">
                                <img
                                    src={user.avatar}
                                    alt={`${user.userName}'s avatar`}
                                    className="message-avatar"
                                />
                                <span className="tooltip-text">{user.userName}</span>
                            </div>
                            <div className="message-content">
                                <p>{msg.content}</p>
                                <span className="timestamp">
                                    {new Date(msg.timestamp).toLocaleTimeString()}
                                </span>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>
            <div className="chat-input">
                <input
                    type="text"
                    placeholder="Type your message..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
                />
                <button onClick={sendMessage}>Send</button>
            </div>
        </div>
    );
};

export default Chatting;
