'use client'

import { useEffect, useRef } from 'react'
import cytoscape from 'cytoscape'
import type { GraphNode, GraphEdge } from '@/lib/types'

interface NetworkGraphProps {
    nodes: GraphNode[]
    edges: GraphEdge[]
    onNodeClick: (nodeId: string) => void
    highlightedNodes?: string[]
}

export default function NetworkGraph({
    nodes,
    edges,
    onNodeClick,
    highlightedNodes = []
}: NetworkGraphProps) {
    const containerRef = useRef<HTMLDivElement>(null)
    const cyRef = useRef<cytoscape.Core | null>(null)

    useEffect(() => {
        if (!containerRef.current) return

        cyRef.current = cytoscape({
            container: containerRef.current,
            elements: [...nodes, ...edges],
            style: [
                {
                    selector: 'node',
                    style: {
                        'background-color': '#ffffff',
                        'border-width': 2,
                        'border-color': '#4F46E5', // Indigo 600
                        'label': 'data(label)',
                        'width': 60,
                        'height': 60,
                        'font-size': 14,
                        'font-weight': 'bold',
                        'color': '#0F172A', // Slate 900
                        'text-valign': 'bottom',
                        'text-margin-y': 8,
                        'text-background-color': '#ffffff',
                        'text-background-opacity': 0.8,
                        'text-background-padding': 4,
                        'text-background-shape': 'roundrectangle',
                        'shadow-blur': 10,
                        'shadow-color': '#000000',
                        'shadow-opacity': 0.1,
                        'shadow-offset-y': 4,
                    } as any
                },
                {
                    selector: 'node.highlighted',
                    style: {
                        'background-color': '#EEF2FF', // Indigo 50
                        'border-width': 4,
                        'border-color': '#4338ca', // Indigo 700
                        'width': 70,
                        'height': 70,
                        'font-size': 16,
                        'shadow-blur': 20,
                        'shadow-opacity': 0.2,
                        'z-index': 9999,
                    } as any
                },
                {
                    selector: 'node.dimmed',
                    style: {
                        'opacity': 0.2,
                        'shadow-opacity': 0,
                    } as any
                },
                {
                    selector: 'edge',
                    style: {
                        'width': (ele: any) => Math.max(2, ele.data('strength') * 1.5),
                        'line-color': '#CBD5E1', // Slate 300
                        'curve-style': 'bezier',
                        'target-arrow-shape': 'none',
                        'opacity': 0.8,
                    }
                },
                {
                    selector: 'edge.dimmed',
                    style: {
                        'opacity': 0.05,
                    }
                }
            ],
            layout: {
                name: 'cose',
                idealEdgeLength: 100,
                nodeOverlap: 20,
                refresh: 20,
                fit: true,
                padding: 30,
                randomize: false,
                componentSpacing: 100,
                nodeRepulsion: 400000,
                edgeElasticity: 100,
                nestingFactor: 5,
                animate: true,
            }
        })

        cyRef.current.on('tap', 'node', (evt) => {
            const nodeId = evt.target.id()
            onNodeClick(nodeId)
        })

        // Resize observer to handle container resizing
        const resizeObserver = new ResizeObserver(() => {
            cyRef.current?.resize()
            cyRef.current?.fit()
        })
        resizeObserver.observe(containerRef.current)

        return () => {
            cyRef.current?.destroy()
            resizeObserver.disconnect()
        }
    }, [nodes, edges])

    // Handle highlighting
    useEffect(() => {
        if (!cyRef.current) return

        const cy = cyRef.current
        cy.batch(() => {
            cy.elements().removeClass('highlighted dimmed')

            if (highlightedNodes.length > 0) {
                const highlighted = cy.collection()
                highlightedNodes.forEach(nodeId => {
                    const node = cy.getElementById(nodeId)
                    if (node.nonempty()) {
                        node.addClass('highlighted')
                        highlighted.merge(node)
                    }
                })

                const notHighlighted = cy.nodes().not(highlighted)
                notHighlighted.addClass('dimmed')
                cy.edges().addClass('dimmed') // Dim all edges by default when filtering

                // Undim edges connected to highlighted nodes if both ends are highlighted? 
                // Or just leave edges dimmed to focus on nodes. Let's keep it simple for now.
            }
        })
    }, [highlightedNodes])

    return (
        <div
            ref={containerRef}
            className="w-full h-full"
        />
    )
}
