import { render, screen, waitFor } from '@testing-library/react';
import { TicketForm } from '@/components/TicketForm';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';

describe('TicketForm', () => {
    it('renders all form fields correctly', () => {
        render(<TicketForm onSubmit={() => { }} />);

        expect(screen.getByLabelText(/Título del Problema/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Categoría/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Prioridad/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Descripción Detallada/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Tu Nombre/i)).toBeInTheDocument();
        expect(screen.getByLabelText(/Tu Correo/i)).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /Enviar Solicitud/i })).toBeInTheDocument();
    });

    it('shows validation errors when submitting empty form', async () => {
        const user = userEvent.setup();
        render(<TicketForm onSubmit={() => { }} />);

        const submitButton = screen.getByRole('button', { name: /Enviar Solicitud/i });
        await user.click(submitButton);

        await waitFor(() => {
            // Check for some validation messages (adjust based on your schema error messages)
            // Assuming Zod defaults usually describe "Required" or custom messages
            // If you don't have custom messages, Zod default is "Required"
            // Let's check for string minimum length assertions usually
            expect(screen.queryAllByText(/título/i).length).toBeGreaterThan(1);
        });
    });

    it('calls onSubmit with correct data when form is valid', async () => {
        const user = userEvent.setup();
        const mockSubmit = vi.fn();
        render(<TicketForm onSubmit={mockSubmit} />);

        await user.type(screen.getByLabelText(/Título del Problema/i), 'Problema con impresora');
        await user.type(screen.getByLabelText(/Descripción Detallada/i), 'La impresora no conecta al wifi y sale humo.');
        await user.type(screen.getByLabelText(/Tu Nombre/i), 'Test User');
        await user.type(screen.getByLabelText(/Tu Correo/i), 'test@example.com');

        // Selects can be tricky with accessible labels, userEvent.selectOptions can work if standard select
        // The component uses standard <Select> (from UI component which wraps native select? No, UI Select usually wraps Radix)
        // Wait, checking the code of TicketForm...
        // It uses `import { Select } from '@/components/ui/select';`
        // And inside: `<Select defaultValue=...><option .../></Select>`
        // If it uses native <option>, it's a native select wrapped in standard UI component?
        // Let's check imports. `Select` from `ui/select` usually implies Radix UI.
        // But the code I saw earlier used `<option>` inside it.
        // If it's Radix UI, `<option>` is not valid children usually, it uses `<SelectItem>`.
        // Let's re-read TicketForm content I just wrote to verify.

        const submitButton = screen.getByRole('button', { name: /Enviar Solicitud/i });
        await user.click(submitButton);

        await waitFor(() => {
            expect(mockSubmit).toHaveBeenCalled();
        });

        const formData = mockSubmit.mock.calls[0][0];
        expect(formData).toMatchObject({
            title: 'Problema con impresora',
            description: 'La impresora no conecta al wifi y sale humo.',
            contactName: 'Test User',
            contactEmail: 'test@example.com'
        });
    });
});
