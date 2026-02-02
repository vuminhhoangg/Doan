import React, { useEffect, useRef, useState } from 'react'

import { Button, Card, Input, Typography, message } from 'antd'

import {
    ArrowUpOutlined,
    CloseOutlined,
    CopyOutlined,
    DislikeOutlined,
    LikeOutlined,
} from '@ant-design/icons'

import RecommendationService from '@/services/recommendation'
import { formatPrice } from '@/utils/format'

import './styles/ChatBox.css'

export default function ChatbotBox() {
    const [open, setOpen] = useState(false)
    const [messages, setMessages] = useState<any>([
        { sender: 'bot', answer: 'Xin chào! Tôi có thể giúp gì cho bạn?' },
    ])
    const [input, setInput] = useState('')
    const [thinking, setThinking] = useState(false)
    const chatEndRef = useRef(null)

    useEffect(() => {
        // @ts-ignore
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [messages])

    useEffect(() => {
        if (open) {
            setTimeout(() => {
                // @ts-ignore
                chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
            }, 50)
        }
    }, [open])

    const sendMessage = async () => {
        if (!input.trim()) return

        const userMsg = { sender: 'user', text: input }
        setMessages((prev: any) => [...prev, userMsg])
        setThinking(true)
        const userInput = input
        setInput('')

        try {
            const res = await RecommendationService.send({
                query: userInput,
            })
            if (res.status === 200) {
                let text =
                    'Dưới đây là những sản phẩm phù hợp với nhu cầu của bạn: <br/>'
                for (let i = 0; i < res.data.results.length; i++) {
                    text += `
                    <a href="${window.location.origin}/product/detail/${res.data.results[i].slug}" target="_blank">${i + 1}. ${res.data.results[i].name}</a>\n
                    <ul style="margin-bottom: 0">
                        <li>Giá: ${formatPrice(res.data.results[i].price)}</li>
                        <li>Thương hiệu: ${res.data.results[i].brand_name.toUpperCase()}</li>
                        <li>Số lượng: ${res.data.results[i].quantity}</li>
                    </ul>
                    `
                }
                setMessages((prev: any) => [
                    ...prev,
                    {
                        sender: 'bot',
                        answer: res.data.answer,
                    },
                ])
            }
        } catch (e) {
            setMessages((prev: any) => [
                ...prev,
                { sender: 'bot', answer: 'Lỗi khi gọi API!' },
            ])
        } finally {
            setThinking(false)
        }
    }

    return (
        <div style={{ position: 'relative' }}>
            <img
                src="https://cdn2.fptshop.com.vn/estore-v2/img/sale-ai/ai-chatbox.png"
                style={{ cursor: 'pointer' }}
                width={50}
                height={50}
                alt="chatbot-avatar"
                onClick={() => setOpen(!open)}
            />
            {open && (
                <Card
                    title="Chatbot"
                    extra={
                        <CloseOutlined
                            onClick={() => setOpen(false)}
                            style={{ cursor: 'pointer' }}
                        />
                    }
                    style={{
                        position: 'fixed',
                        bottom: 20,
                        right: 80,
                        width: 480,
                        height: 600,
                        display: 'flex',
                        flexDirection: 'column',
                    }}
                    styles={{
                        body: {
                            padding: 0,
                            display: 'flex',
                            flexDirection: 'column',
                            overflowY: 'auto',
                            height: '100%',
                        },
                    }}
                    actions={[
                        <div>
                            <div
                                style={{
                                    padding: '12px 12px 6px 6px',
                                    display: 'flex',
                                    gap: 8,
                                }}
                            >
                                <Input.TextArea
                                    placeholder="Bạn cần hỗ trợ gì?"
                                    value={input}
                                    rows={3}
                                    onChange={(e) => setInput(e.target.value)}
                                    // onPressEnter={sendMessage}
                                    variant="borderless"
                                />
                                <Button
                                    type="primary"
                                    icon={<ArrowUpOutlined />}
                                    shape="circle"
                                    disabled={!input}
                                    onClick={sendMessage}
                                ></Button>
                            </div>
                            <Typography.Text
                                style={{ textAlign: 'center' }}
                                type="secondary"
                                italic
                            >
                                Thông tin được AI hỗ trợ chỉ mang tính chất tham
                                khảo
                            </Typography.Text>
                        </div>,
                    ]}
                >
                    <div
                        style={{
                            flex: 1,
                            padding: 12,
                            overflowY: 'auto',
                            background: '#fafafa',
                        }}
                    >
                        {messages.map((m: any, i: number) => (
                            <div
                                key={i}
                                style={{
                                    display: 'flex',
                                    justifyContent:
                                        m.sender === 'user'
                                            ? 'flex-end'
                                            : 'flex-start',
                                    marginBottom: 8,
                                }}
                            >
                                <div
                                    style={{
                                        maxWidth: '70%',
                                        padding: '8px 12px',
                                        borderRadius: 12,
                                        background:
                                            m.sender === 'user'
                                                ? '#1677ff'
                                                : 'white',
                                        color:
                                            m.sender === 'user'
                                                ? 'white'
                                                : 'black',
                                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                                    }}
                                >
                                    {m.sender === 'bot' ? (
                                        <span
                                            dangerouslySetInnerHTML={{
                                                __html: m.answer,
                                            }}
                                        />
                                    ) : (
                                        m.text
                                    )}
                                    <div style={{ float: 'right' }}>
                                        <Button
                                            icon={<LikeOutlined />}
                                            style={{
                                                color:
                                                    m.sender === 'user'
                                                        ? 'white'
                                                        : 'black',
                                            }}
                                            size="small"
                                            type="text"
                                            onClick={() => sendMessage()}
                                        />
                                        <Button
                                            icon={<DislikeOutlined />}
                                            style={{
                                                color:
                                                    m.sender === 'user'
                                                        ? 'white'
                                                        : 'black',
                                            }}
                                            size="small"
                                            type="text"
                                            onClick={() => sendMessage()}
                                        />
                                        <Button
                                            icon={<CopyOutlined />}
                                            style={{
                                                color:
                                                    m.sender === 'user'
                                                        ? 'white'
                                                        : 'black',
                                            }}
                                            size="small"
                                            type="text"
                                            onClick={() => {
                                                navigator.clipboard
                                                    .writeText(m.text)
                                                    .then(() => {
                                                        message.success(
                                                            'Đã copy!'
                                                        )
                                                    })
                                                    .catch(() => {
                                                        message.error(
                                                            'Không thể copy!'
                                                        )
                                                    })
                                            }}
                                        />
                                    </div>
                                </div>
                            </div>
                        ))}
                        {thinking && (
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'flex-start',
                                    marginBottom: 8,
                                }}
                            >
                                <div
                                    style={{
                                        padding: '8px 12px',
                                        borderRadius: 12,
                                        background: 'white',
                                        boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                                        display: 'flex',
                                        gap: 4,
                                    }}
                                >
                                    <span className="dot"></span>
                                    <span className="dot"></span>
                                    <span className="dot"></span>
                                </div>
                            </div>
                        )}
                        <div ref={chatEndRef} />
                    </div>
                </Card>
            )}
        </div>
    )
}
