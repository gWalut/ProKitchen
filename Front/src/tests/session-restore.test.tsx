import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../features/auth/context/AuthContext';
import { ProtectedRoute } from '../features/auth/components/ProtectedRoute';

jest.mock('../api/client', () => ({
    api: { initialize: jest.fn(), refreshPromise: null },
    ApiClient: class ApiClient {}
}));
import { api } from '../api/client';

function renderProtected() {
    render(<MemoryRouter initialEntries={['/favorites']}><AuthProvider><Routes>
        <Route path="/favorites" element={<ProtectedRoute><div>Личные блюда</div></ProtectedRoute>} />
        <Route path="/login" element={<div>Вход</div>} />
    </Routes></AuthProvider></MemoryRouter>);
}

afterEach(() => { localStorage.clear(); jest.clearAllMocks(); });

test('ожидает восстановление сессии и открывает защищённую страницу', async () => {
    localStorage.setItem('accessToken', `header.${btoa(JSON.stringify({ userId: 1, email: 'test@example.com', role: 'user' }))}.signature`);
    (api.initialize as jest.Mock).mockResolvedValue(true);
    renderProtected();
    expect(await screen.findByText('Личные блюда')).toBeInTheDocument();
    expect(screen.queryByText('Вход')).not.toBeInTheDocument();
});

test('без токена перенаправляет на вход', async () => {
    (api.initialize as jest.Mock).mockResolvedValue(false);
    renderProtected();
    expect(await screen.findByText('Вход')).toBeInTheDocument();
});
