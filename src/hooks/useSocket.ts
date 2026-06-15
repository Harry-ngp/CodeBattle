import { useEffect, useRef, useCallback } from 'react'
import io, { Socket } from 'socket.io-client'

const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000'

export function useSocket() {
  const socketRef = useRef<Socket | null>(null)
  const isConnected = useRef(false)

  useEffect(() => {
    if (socketRef.current?.connected) return

    socketRef.current = io(SOCKET_URL, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    })

    socketRef.current.on('connect', () => {
      isConnected.current = true
      console.log('Socket connected')
    })

    socketRef.current.on('disconnect', () => {
      isConnected.current = false
      console.log('Socket disconnected')
    })

    return () => {
      if (socketRef.current) {
        socketRef.current.disconnect()
      }
    }
  }, [])

  const emit = useCallback((event: string, data?: any) => {
    if (socketRef.current?.connected) {
      socketRef.current.emit(event, data)
    }
  }, [])

  const on = useCallback((event: string, callback: (data: any) => void) => {
    socketRef.current?.on(event, callback)
  }, [])

  const off = useCallback((event: string) => {
    socketRef.current?.off(event)
  }, [])

  return {
    socket: socketRef.current,
    emit,
    on,
    off,
    isConnected: isConnected.current,
  }
}
