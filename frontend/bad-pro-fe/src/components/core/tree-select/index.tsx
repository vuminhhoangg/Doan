import React, { useCallback, useEffect, useRef, useState } from 'react'

import { Button, TreeSelect } from 'antd'

const TreeSelectComponent: React.FC<any> = ({
    label,
    treeData,
    defaultValue,
    style,
    value = [],
    onChange,
    disabled = false,
    loading = false,
}) => {
    const [isMounted, setIsMounted] = useState(false)
    const isMountedRef = useRef(false)
    const [processedTreeData, setProcessedTreeData] = useState(treeData)
    const [selectedTypeId, setSelectedTypeId] = useState<string | null>(null)

    useEffect(() => {
        setIsMounted(true)
        isMountedRef.current = true

        return () => {
            setIsMounted(false)
            isMountedRef.current = false
        }
    }, [])

    const findTypeIdByValue = (
        data: any[],
        val: string | string[] | null
    ): string | null => {
        if (!val) return null
        const valArr = Array.isArray(val) ? val : [val]
        for (const node of data) {
            if (node.children) {
                const found = findTypeIdByValue(node.children, valArr)
                if (found) return found
            } else {
                if (valArr.includes(node.value)) {
                    return node.info?.typeId || null
                }
            }
        }
        return null
    }

    const updateDisabledNodes = (data: any[], typeId: string | null): any[] => {
        if (!typeId) {
            return data?.map((node) => {
                if (node.children) {
                    return {
                        ...node,
                        children: updateDisabledNodes(node.children, typeId),
                    }
                }
                return { ...node, disabled: false }
            })
        }

        return data?.map((node) => {
            if (node.children) {
                return {
                    ...node,
                    children: updateDisabledNodes(node.children, typeId),
                }
            }
            return {
                ...node,
                disabled: node.info?.typeId !== typeId,
            }
        })
    }

    const getAllValues = (data: any[]): string[] => {
        return data.reduce((acc: string[], item) => {
            if (item.children) {
                acc = acc.concat(getAllValues(item.children))
            } else {
                acc.push(item.value)
            }
            return acc
        }, [])
    }

    useEffect(() => {
        setProcessedTreeData(updateDisabledNodes(treeData, selectedTypeId))
    }, [treeData, selectedTypeId])

    const handleChange = useCallback(
        (newValue: string[] | string | null) => {
            if (!disabled && isMountedRef.current) {
                // const newSelectedTypeId = findTypeIdByValue(treeData, newValue)
                // setSelectedTypeId(newSelectedTypeId)
                onChange?.(newValue)
            }
        },
        [disabled, onChange, treeData]
    )

    const selectAll = useCallback(() => {
        if (!disabled && isMountedRef.current) {
            onChange?.(getAllValues(processedTreeData))
        }
    }, [disabled, treeData, onChange])

    const unselectAll = useCallback(() => {
        if (!disabled && isMountedRef.current) {
            onChange?.([])
            setSelectedTypeId(null)
        }
    }, [disabled, onChange])

    if (!isMounted) {
        return null
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', ...style }}>
            <label style={{ fontWeight: 'bold', marginBottom: 4 }}>
                {label}
            </label>
            <TreeSelect
                treeData={processedTreeData}
                value={value}
                onChange={disabled ? undefined : handleChange}
                treeCheckable
                defaultValue={defaultValue}
                placeholder={`Select ${label.toLowerCase()}`}
                style={{ width: '100%' }}
                disabled={disabled}
                loading={loading}
                popupRender={(menu) => (
                    <div>
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                padding: '5px 10px',
                                borderBottom: '1px solid #ddd',
                                marginBottom: '6px',
                                opacity: disabled ? 0.5 : 1,
                            }}
                        >
                            <div>
                                <Button
                                    variant="text"
                                    color="primary"
                                    onClick={(e) => {
                                        e.preventDefault()
                                        e.stopPropagation()
                                        selectAll()
                                    }}
                                >
                                    Select All
                                </Button>
                                <Button
                                    variant="text"
                                    color="danger"
                                    onClick={(e) => {
                                        e.preventDefault()
                                        e.stopPropagation()
                                        unselectAll()
                                    }}
                                >
                                    Unselect All
                                </Button>
                            </div>
                        </div>
                        {menu}
                    </div>
                )}
                maxTagCount="responsive"
            />
        </div>
    )
}

export default TreeSelectComponent
