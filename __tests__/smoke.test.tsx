import { expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'

function SmokeComponent() {
    return <h1>Hello Vitest</h1>
}

test('Smoke Test', () => {
    render(<SmokeComponent />)
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Hello Vitest')
})
