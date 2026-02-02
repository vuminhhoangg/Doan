'use client'

import React from 'react'

import { Button, Card, Col, Input, Pagination, Row, Select, Spin } from 'antd'

import { ClearOutlined, FilterOutlined } from '@ant-design/icons'
import { useLocation } from 'react-router-dom'

import ProductCard from '@/components/card/ProductCard'
import useDebounce from '@/hooks/useDebounce'
import { useMergedState } from '@/hooks/useMergedState'
import BrandService from '@/services/brand'
import CategoryService from '@/services/category'
import ProductService from '@/services/product'

import '../styles/Product.css'

const ProductPage: React.FC = () => {
    const [currentPage, setCurrentPage] = React.useState(1)
    const [pageSize] = React.useState(12)
    const [searchText, setSearchText] = React.useState('')
    const debouncedSearchText = useDebounce(searchText, 700)
    const [loading, setLoading] = React.useState(false)
    const [products, setProducts] = React.useState<any>([])
    const [totalProducts, setTotalProducts] = React.useState(0)
    const [categories, setCategories] = React.useState([])
    const [brands, setBrands] = React.useState([])
    const [filterOptions, setFilterOptions] = useMergedState<any>({
        category: '',
        brand: '',
        sortBy: 'created_at',
        searchText: '',
        price: '',
    })
    const location = useLocation()

    React.useEffect(() => {
        if (location.state?.category) {
            setFilterOptions({
                category: location.state.category,
            })
        }
        if (location.state?.brand) {
            setFilterOptions({
                brand: location.state.brand,
            })
        }
        setCurrentPage(1)
    }, [location.state])

    const sortOptions = [
        { label: 'Mới Nhất', value: 'created_at' },
        { label: 'Cũ Nhất', value: '-created_at' },
        { label: 'Giá: Thấp → Cao', value: 'price' },
        { label: 'Giá: Cao → Thấp', value: '-price' },
        { label: 'Tên: A → Z', value: 'name' },
        { label: 'Tên: Z → A', value: '-name' },
    ]

    const priceOptions = [
        { label: 'Tất cả', value: '' },
        { label: 'Dưới 500k', value: '0-500000' },
        { label: '500k - 1 triệu', value: '500000-1000000' },
        { label: '1 - 2 triệu', value: '1000000-2000000' },
        { label: '2 - 3 triệu', value: '2000000-3000000' },
        { label: 'Giá trên 3 triệu', value: '3000000-' },
    ]

    const fetchProducts = async (page = 1, pageSize = 12, filter: any) => {
        setLoading(true)
        const offset = (page - 1) * pageSize
        try {
            const response = await ProductService.list({
                limit: pageSize,
                offset: offset,
                ...filter,
            })
            if (response.status === 200) {
                setProducts(response.data.results)
                setCurrentPage(response.data.current_page)
                setTotalProducts(response.data.count)
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    const fetchCategories = async () => {
        try {
            const response = await CategoryService.list({})
            if (response.status === 200) {
                setCategories(response.data)
            }
        } catch (e) {
            console.error(e)
        }
    }

    const fetchBrands = async () => {
        try {
            const response = await BrandService.list({})
            if (response.status === 200) {
                setBrands(response.data)
            }
        } catch (e) {
            console.error(e)
        }
    }

    const handleChangePage = (page: any, pageSize: any) => {
        const [price_min, price_max] = filterOptions.price.split('-')
        void fetchProducts(page, pageSize, {
            brand: filterOptions.brand,
            category: filterOptions.category,
            ordering: filterOptions.sortBy,
            search: filterOptions.searchText,
            price_min: price_min,
            price_max: price_max,
        })
    }

    const handleReset = () => {
        setSearchText('')
        setFilterOptions({
            category: 'all',
            brand: 'all',
            sortBy: '-created_at',
            searchText: '',
            price: '',
        })
        setCurrentPage(1)
    }

    React.useEffect(() => {
        setFilterOptions({ searchText: debouncedSearchText })
    }, [debouncedSearchText])

    React.useEffect(() => {
        const [price_min, price_max] = filterOptions.price.split('-')
        void fetchProducts(1, 12, {
            brand: filterOptions.brand,
            category: filterOptions.category,
            ordering: filterOptions.sortBy,
            search: filterOptions.searchText,
            price_min: price_min,
            price_max: price_max,
        })
    }, [
        filterOptions.category,
        filterOptions.brand,
        filterOptions.sortBy,
        filterOptions.searchText,
        filterOptions.price,
    ])

    React.useEffect(() => {
        void fetchCategories()
        void fetchBrands()
    }, [])

    return (
        <div className="product-page">
            <section className="product-hero-section">
                <div className="product-hero-floating-1" />
                <div className="product-hero-floating-2" />

                <div className="product-hero-content">
                    <h1 className="product-hero-title">Cửa Hàng Sản Phẩm</h1>
                    <p className="product-hero-description">
                        Khám phá bộ sưu tập đầy đủ các sản phẩm cầu lông chất
                        lượng cao
                    </p>
                </div>
            </section>

            <section className="product-list-section">
                <div className="product-list-background" />
                <div className="product-list-content">
                    <div className="product-search-section">
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                            }}
                        >
                            <Input.Search
                                placeholder="Tìm kiếm sản phẩm, mã sản phẩm..."
                                size="large"
                                value={searchText}
                                onChange={(e) => {
                                    setSearchText(e.target.value)
                                    setCurrentPage(1)
                                }}
                                style={{ borderRadius: 8 }}
                                allowClear
                            />
                        </div>
                    </div>

                    <div className="product-filter-section">
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                marginBottom: '16px',
                            }}
                        >
                            <FilterOutlined
                                style={{ fontSize: '18px', color: '#667eea' }}
                            />
                            <span
                                style={{ fontWeight: '600', fontSize: '16px' }}
                            >
                                Bộ Lọc
                            </span>
                        </div>

                        <Row gutter={[16, 16]}>
                            <Col xs={24} sm={12} md={4}>
                                <div>
                                    <label
                                        style={{
                                            fontWeight: '600',
                                            fontSize: '14px',
                                            color: '#333',
                                            display: 'block',
                                            marginBottom: '8px',
                                        }}
                                    >
                                        Danh Mục
                                    </label>
                                    <Select
                                        value={filterOptions.category}
                                        onChange={(value) => {
                                            setFilterOptions({
                                                category: value,
                                            })
                                            setCurrentPage(1)
                                        }}
                                        size="large"
                                        style={{
                                            width: '100%',
                                            borderRadius: '8px',
                                        }}
                                    >
                                        <Select.Option value="">
                                            Tất cả
                                        </Select.Option>
                                        {categories.map((category: any) => (
                                            <Select.Option
                                                key={category.code}
                                                value={category.id}
                                            >
                                                {category.name}
                                            </Select.Option>
                                        ))}
                                    </Select>
                                </div>
                            </Col>
                            <Col xs={24} sm={12} md={4}>
                                <div>
                                    <label
                                        style={{
                                            fontWeight: '600',
                                            fontSize: '14px',
                                            color: '#333',
                                            display: 'block',
                                            marginBottom: '8px',
                                        }}
                                    >
                                        Thương Hiệu
                                    </label>
                                    <Select
                                        showSearch
                                        filterOption={(input, option) => {
                                            const brandData: any = brands.find(
                                                (b: any) =>
                                                    b.id === option?.value
                                            )
                                            if (!brandData) return false
                                            return (
                                                brandData.name
                                                    .toLowerCase()
                                                    .includes(
                                                        input.toLowerCase()
                                                    ) ||
                                                brandData.code
                                                    .toLowerCase()
                                                    .includes(
                                                        input.toLowerCase()
                                                    ) ||
                                                brandData.name
                                                    .toLowerCase()
                                                    .replace(' ', '')
                                                    .includes(
                                                        input.toLowerCase()
                                                    ) ||
                                                brandData.code
                                                    .toLowerCase()
                                                    .replace('-', ' ')
                                                    .includes(
                                                        input.toLowerCase()
                                                    ) ||
                                                brandData.code
                                                    .toLowerCase()
                                                    .replace('-', '')
                                                    .includes(
                                                        input.toLowerCase()
                                                    )
                                            )
                                        }}
                                        value={filterOptions.brand}
                                        onChange={(value) => {
                                            setFilterOptions({ brand: value })
                                            setCurrentPage(1)
                                        }}
                                        size="large"
                                        style={{
                                            width: '100%',
                                            borderRadius: '8px',
                                        }}
                                    >
                                        <Select.Option value="">
                                            Tất cả
                                        </Select.Option>
                                        {brands.map((brand: any) => (
                                            <Select.Option
                                                key={brand.code}
                                                value={brand.id}
                                            >
                                                {brand.name}
                                            </Select.Option>
                                        ))}
                                    </Select>
                                </div>
                            </Col>
                            <Col xs={24} sm={12} md={4}>
                                <div>
                                    <label
                                        style={{
                                            fontWeight: '600',
                                            fontSize: '14px',
                                            color: '#333',
                                            display: 'block',
                                            marginBottom: '8px',
                                        }}
                                    >
                                        Sắp Xếp
                                    </label>
                                    <Select
                                        value={filterOptions.sortBy}
                                        options={sortOptions}
                                        onChange={(value) => {
                                            setFilterOptions({ sortBy: value })
                                            setCurrentPage(1)
                                        }}
                                        size="large"
                                        style={{
                                            width: '100%',
                                            borderRadius: '8px',
                                        }}
                                    />
                                </div>
                            </Col>
                            <Col xs={24} sm={12} md={4}>
                                <div>
                                    <label
                                        style={{
                                            fontWeight: '600',
                                            fontSize: '14px',
                                            color: '#333',
                                            display: 'block',
                                            marginBottom: '8px',
                                        }}
                                    >
                                        Mức giá
                                    </label>
                                    <Select
                                        value={filterOptions.price}
                                        options={priceOptions}
                                        onChange={(value) => {
                                            setFilterOptions({ price: value })
                                            setCurrentPage(1)
                                        }}
                                        size="large"
                                        style={{
                                            width: '100%',
                                            borderRadius: '8px',
                                        }}
                                    />
                                </div>
                            </Col>
                            <Col xs={24} sm={12} md={4}>
                                <div>
                                    <label
                                        style={{
                                            fontWeight: '600',
                                            fontSize: '14px',
                                            color: '#333',
                                            display: 'block',
                                            marginBottom: '8px',
                                        }}
                                    >
                                        Chi nhánh
                                    </label>
                                    <Select
                                        defaultValue="ha-noi"
                                        options={[
                                            {
                                                label: 'Hà Nội',
                                                value: 'ha-noi',
                                            },
                                        ]}
                                        size="large"
                                        style={{
                                            width: '100%',
                                            borderRadius: '8px',
                                        }}
                                    />
                                </div>
                            </Col>
                            <Col xs={24} sm={12} md={4}>
                                <div>
                                    <label
                                        style={{
                                            fontWeight: '600',
                                            fontSize: '14px',
                                            color: '#333',
                                            display: 'block',
                                            marginBottom: '8px',
                                        }}
                                    >
                                        &nbsp;
                                    </label>
                                    <Button
                                        icon={<ClearOutlined />}
                                        onClick={handleReset}
                                        size="large"
                                        style={{
                                            width: '100%',
                                            borderRadius: '8px',
                                            color: '#667eea',
                                            borderColor: '#667eea',
                                        }}
                                    >
                                        Xóa Bộ Lọc
                                    </Button>
                                </div>
                            </Col>
                        </Row>
                    </div>

                    <div className="product-result-info">
                        <p
                            style={{
                                margin: 0,
                                color: '#666',
                                fontSize: '14px',
                            }}
                        >
                            Tìm thấy{' '}
                            <span
                                style={{ fontWeight: 'bold', color: '#667eea' }}
                            >
                                {totalProducts}
                            </span>{' '}
                            sản phẩm
                        </p>
                    </div>

                    {products.length > 0 ? (
                        <>
                            <Row
                                gutter={[24, 24]}
                                style={{ marginTop: '24px' }}
                            >
                                {products.map((product: any) => (
                                    <Col
                                        xs={24}
                                        sm={12}
                                        md={8}
                                        lg={6}
                                        key={product.id}
                                    >
                                        <ProductCard product={product} />
                                    </Col>
                                ))}
                            </Row>

                            <Row justify="center" style={{ marginTop: '60px' }}>
                                <Pagination
                                    current={currentPage}
                                    pageSize={pageSize}
                                    total={totalProducts}
                                    onChange={handleChangePage}
                                    showSizeChanger={false}
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'center',
                                    }}
                                />
                            </Row>
                        </>
                    ) : (
                        <Card
                            style={{
                                marginTop: '40px',
                                textAlign: 'center',
                                borderRadius: '12px',
                                border: 'none',
                                background: '#f5f7fa',
                            }}
                        >
                            <p
                                style={{
                                    fontSize: '16px',
                                    color: '#999',
                                    margin: 0,
                                }}
                            >
                                Không tìm thấy sản phẩm phù hợp. Hãy thử thay
                                đổi bộ lọc của bạn.
                            </p>
                        </Card>
                    )}
                </div>
            </section>

            <section className="product-promo-section">
                <div className="product-promo-floating-1" />
                <div className="product-promo-floating-2" />

                <div className="product-promo-content">
                    <Row
                        align="middle"
                        justify="space-between"
                        gutter={[40, 40]}
                    >
                        <Col xs={24} md={12}>
                            <h2
                                style={{
                                    color: 'white',
                                    fontSize: '32px',
                                    fontWeight: 'bold',
                                    marginBottom: '16px',
                                }}
                            >
                                Ưu Đãi Đặc Biệt Cho Bạn
                            </h2>
                            <p
                                style={{
                                    color: 'rgba(255,255,255,0.9)',
                                    fontSize: '16px',
                                    marginBottom: '24px',
                                    lineHeight: '1.8',
                                }}
                            >
                                Nhận giảm 15% cho tất cả sản phẩm khi mua lần
                                đầu tiên. Sử dụng mã: BADPRO2024
                            </p>
                            <Button
                                type="primary"
                                size="large"
                                className="product-promo-btn"
                            >
                                Mua Ngay
                            </Button>
                        </Col>
                        <Col xs={24} md={12}>
                            <Card
                                style={{
                                    borderRadius: '12px',
                                    background: 'rgba(255,255,255,0.95)',
                                }}
                            >
                                <div style={{ textAlign: 'center' }}>
                                    <h3
                                        style={{
                                            fontSize: '24px',
                                            fontWeight: 'bold',
                                            marginBottom: '12px',
                                        }}
                                    >
                                        Giao Hàng Miễn Phí
                                    </h3>
                                    <p
                                        style={{
                                            color: '#666',
                                            marginBottom: '16px',
                                        }}
                                    >
                                        Cho các đơn hàng trên 500.000đ
                                    </p>
                                    <Button
                                        type="primary"
                                        className="product-promo-card-btn"
                                    >
                                        Tìm Hiểu Thêm
                                    </Button>
                                </div>
                            </Card>
                        </Col>
                    </Row>
                </div>
            </section>

            <section className="product-cta-section">
                <div className="product-cta-floating-1" />
                <div className="product-cta-floating-2" />

                <div className="product-cta-content">
                    <h2
                        style={{
                            color: 'white',
                            marginBottom: '24px',
                            fontSize: '32px',
                            fontWeight: 'bold',
                        }}
                    >
                        Không Tìm Thấy Sản Phẩm Bạn Muốn?
                    </h2>
                    <p
                        style={{
                            fontSize: '18px',
                            color: 'rgba(255,255,255,0.9)',
                            marginBottom: '40px',
                        }}
                    >
                        Liên hệ với đội tư vấn của chúng tôi để nhận gợi ý sản
                        phẩm phù hợp nhất
                    </p>
                    <Row gutter={18} justify="center">
                        <Col>
                            <Button
                                type="primary"
                                size="large"
                                className="product-cta-primary-btn"
                            >
                                Tư Vấn Miễn Phí
                            </Button>
                        </Col>
                        <Col>
                            <Button
                                size="large"
                                className="product-cta-secondary-btn"
                            >
                                Xem Danh Mục
                            </Button>
                        </Col>
                    </Row>
                </div>
            </section>
            {loading && (
                <div className="full-page-loading">
                    <Spin
                        fullscreen={true}
                        size="large"
                        tip="Đang tải dữ liệu..."
                    />
                </div>
            )}
        </div>
    )
}

export default ProductPage
