import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import BookFilters from '../components/BookFilters';
import { FiltersData } from '../types';

const mockFiltersData: FiltersData = {
  authors: [
    { id: 1, name: 'Author 1' },
    { id: 2, name: 'Author 2' },
  ],
  publishers: [
    { id: 1, name: 'Publisher 1' },
    { id: 2, name: 'Publisher 2' },
  ],
  genres: [
    { id: 1, name: 'Fiction' },
    { id: 2, name: 'Non-Fiction' },
  ],
};

describe('BookFilters', () => {
  it('renders all filter inputs', () => {
    const mockOnFilterChange = vi.fn();
    const mockOnSearch = vi.fn();

    render(
      <BookFilters
        filters={{}}
        filtersData={mockFiltersData}
        onFilterChange={mockOnFilterChange}
        onSearch={mockOnSearch}
        searchValue=""
      />
    );

    expect(screen.getByPlaceholderText(/buscar por título/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/género/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/editorial/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/autor/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/disponibilidad/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/ordenar por/i)).toBeInTheDocument();
  });

  it('calls onSearch when typing in search input', () => {
    const mockOnFilterChange = vi.fn();
    const mockOnSearch = vi.fn();

    render(
      <BookFilters
        filters={{}}
        filtersData={mockFiltersData}
        onFilterChange={mockOnFilterChange}
        onSearch={mockOnSearch}
        searchValue=""
      />
    );

    const searchInput = screen.getByPlaceholderText(/buscar por título/i);
    fireEvent.change(searchInput, { target: { value: 'test' } });

    expect(mockOnSearch).toHaveBeenCalledWith('test');
  });

  it('calls onFilterChange when selecting a genre', () => {
    const mockOnFilterChange = vi.fn();
    const mockOnSearch = vi.fn();

    render(
      <BookFilters
        filters={{}}
        filtersData={mockFiltersData}
        onFilterChange={mockOnFilterChange}
        onSearch={mockOnSearch}
        searchValue=""
      />
    );

    const genreSelect = screen.getByLabelText(/género/i);
    fireEvent.change(genreSelect, { target: { value: 'Fiction' } });

    expect(mockOnFilterChange).toHaveBeenCalledWith({
      genre: 'Fiction',
      page: 1,
    });
  });

  it('calls onFilterChange when selecting availability', () => {
    const mockOnFilterChange = vi.fn();
    const mockOnSearch = vi.fn();

    render(
      <BookFilters
        filters={{}}
        filtersData={mockFiltersData}
        onFilterChange={mockOnFilterChange}
        onSearch={mockOnSearch}
        searchValue=""
      />
    );

    const availabilitySelect = screen.getByLabelText(/disponibilidad/i);
    fireEvent.change(availabilitySelect, { target: { value: 'true' } });

    expect(mockOnFilterChange).toHaveBeenCalledWith({
      available: 'true',
      page: 1,
    });
  });

  it('renders filter options from filtersData', () => {
    const mockOnFilterChange = vi.fn();
    const mockOnSearch = vi.fn();

    render(
      <BookFilters
        filters={{}}
        filtersData={mockFiltersData}
        onFilterChange={mockOnFilterChange}
        onSearch={mockOnSearch}
        searchValue=""
      />
    );

    expect(screen.getByText('Author 1')).toBeInTheDocument();
    expect(screen.getByText('Author 2')).toBeInTheDocument();
    expect(screen.getByText('Publisher 1')).toBeInTheDocument();
    expect(screen.getByText('Publisher 2')).toBeInTheDocument();
    expect(screen.getByText('Fiction')).toBeInTheDocument();
    expect(screen.getByText('Non-Fiction')).toBeInTheDocument();
  });

  it('handles null filtersData gracefully', () => {
    const mockOnFilterChange = vi.fn();
    const mockOnSearch = vi.fn();

    render(
      <BookFilters
        filters={{}}
        filtersData={null}
        onFilterChange={mockOnFilterChange}
        onSearch={mockOnSearch}
        searchValue=""
      />
    );

    expect(screen.getByPlaceholderText(/buscar por título/i)).toBeInTheDocument();
  });
});
