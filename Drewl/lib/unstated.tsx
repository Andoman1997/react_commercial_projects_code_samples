import React from 'react'

const EMPTY: unique symbol = Symbol()

export interface ContainerProviderProps<State = void> {
  initialState?: State
  children: React.ReactNode
}

export interface Container<Value, State = void> {
  Provider: React.ComponentType<ContainerProviderProps<State>>
  useContainer: () => Value
}

/**
 * Creates a type-safe React context container with hook-based API.
 * 
 * Similar to unstated-next but with stricter TypeScript support.
 * Provides a clean API for state management without prop drilling.
 * 
 * The EMPTY symbol ensures we can detect when a component is used
 * outside of its Provider, throwing a helpful error.
 */
export function createContainer<Value, State = void>(
  useHook: (initialState?: State) => Value
): Container<Value, State> {
  const Context = React.createContext<Value | typeof EMPTY>(EMPTY)

  const Provider: React.FC<ContainerProviderProps<State>> = props => {
    const value = useHook(props.initialState)
    return <Context.Provider value={value}>{props.children}</Context.Provider>
  }

  const useContainer = (): Value => {
    const value = React.useContext(Context)
    if (value === EMPTY) {
      throw new Error('Component must be wrapped with <Container.Provider>')
    }
    return value
  }

  return { Provider, useContainer }
}

