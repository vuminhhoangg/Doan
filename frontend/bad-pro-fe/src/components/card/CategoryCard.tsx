'use client'

import { Card } from 'antd'

import { useNavigate } from 'react-router-dom'

import { PATHS } from '@/routers/path'

import './styles/CategoryCard.css'

interface CategoryCardProps {
    category: {
        id: number
        name: string
        code: string
    }
}

export default function CategoryCard({ category }: CategoryCardProps) {
    const navigate = useNavigate()
    const getIcon = (code: string) => {
        const icons: { [key: string]: string } = {
            'vot-cau-long': '🎾',
            'giay-cau-long': '👟',
            'cuoc-dan-vot': '🧵',
            'qua-cau-long': '⚪',
            'vo-cau-long': '🧦',
        }
        return icons[code] || '📦'
    }

    return (
        <Card
            className="category-card"
            hoverable
            styles={{ body: { padding: '24px', textAlign: 'center' } }}
            style={{ borderRadius: '12px', border: 'none', height: '100%' }}
            onClick={() =>
                navigate(PATHS.PRODUCT, {
                    state: {
                        category: category.id,
                    },
                })
            }
        >
            <div
                className="category-icon"
                style={{ fontSize: '48px', marginBottom: '16px' }}
            >
                {getIcon(category.code)}
            </div>
            <h4
                style={{
                    fontSize: '16px',
                    fontWeight: '600',
                    marginBottom: 0,
                    color: '#333',
                }}
            >
                {category.name}
            </h4>
        </Card>
    )
}
