import React from 'react';
import { BookFilters as BookFiltersType, FiltersData } from '../types';

interface BookFiltersProps {
  filters: BookFiltersType;
  filtersData: FiltersData | null;
  onFilterChange: (filters: BookFiltersType) => void;
  onSearch: (search: string) => void;
  searchValue: string;
}

export default function BookFilters({
  filters,
  filtersData,
  onFilterChange,
  onSearch,
  searchValue,
}: BookFiltersProps) {
  const handleChange = (
    e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>
  ) => {
    const { name, value } = e.target;
    onFilterChange({
      ...filters,
      [name]: value === '' ? undefined : value,
      page: 1,
    });
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow mb-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Buscar
          </label>
          <input
            type="text"
            name="search"
            value={searchValue}
            onChange={(e) => onSearch(e.target.value)}
            placeholder="Buscar por título..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div>
          <label htmlFor="genre" className="block text-sm font-medium text-gray-700 mb-1">
            Género
          </label>
          <select
            id="genre"
            name="genre"
            value={filters.genre || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">Todos</option>
            {filtersData?.genres.map((genre) => (
              <option key={genre.id} value={genre.name}>
                {genre.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="publisher" className="block text-sm font-medium text-gray-700 mb-1">
            Editorial
          </label>
          <select
            id="publisher"
            name="publisher"
            value={filters.publisher || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">Todas</option>
            {filtersData?.publishers.map((publisher) => (
              <option key={publisher.id} value={publisher.name}>
                {publisher.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="author" className="block text-sm font-medium text-gray-700 mb-1">
            Autor
          </label>
          <select
            id="author"
            name="author"
            value={filters.author || ''}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">Todos</option>
            {filtersData?.authors.map((author) => (
              <option key={author.id} value={author.name}>
                {author.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="available" className="block text-sm font-medium text-gray-700 mb-1">
            Disponibilidad
          </label>
          <select
            id="available"
            name="available"
            value={filters.available === undefined ? '' : String(filters.available)}
            onChange={handleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
          >
            <option value="">Todos</option>
            <option value="true">Disponible</option>
            <option value="false">No disponible</option>
          </select>
        </div>

        <div>
          <label htmlFor="sortBy" className="block text-sm font-medium text-gray-700 mb-1">
            Ordenar por
          </label>
          <div className="flex space-x-2">
            <select
              id="sortBy"
              name="sortBy"
              value={filters.sortBy || 'createdAt'}
              onChange={handleChange}
              className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="title">Título</option>
              <option value="price">Precio</option>
              <option value="createdAt">Fecha</option>
              <option value="author">Autor</option>
              <option value="publisher">Editorial</option>
              <option value="genre">Género</option>
            </select>
            <select
              name="sortOrder"
              value={filters.sortOrder || 'DESC'}
              onChange={handleChange}
              className="w-20 px-2 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="ASC">Asc</option>
              <option value="DESC">Desc</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
