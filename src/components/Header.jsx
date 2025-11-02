import React from 'react'

export default function Header({ children }) {
  return (
    <header className="header">
      <h1 className="logo">ToDoList<span>•</span></h1>
      <div className="header-right">
        {children}
      </div>
    </header>
  )
}
