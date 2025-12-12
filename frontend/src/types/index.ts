export interface User {
  id: number;
  email: string;
  name: string;
}

export interface Author {
  id: number;
  name: string;
}

export interface Publisher {
  id: number;
  name: string;
}

export interface Genre {
  id: number;
  name: string;
}

export interface Book {
  id: number;
  title: string;
  authorId: number;
  publisherId: number;
  genreId: number;
  price: number;
  available: boolean;
  imageUrl: string | null;
  author: Author;
  publisher: Publisher;
  genre: Genre;
  createdAt: string;
  updatedAt: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  name: string;
}

export interface LoginResponse {
  accessToken: string;
  user: User;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface BookFilters {
  search?: string;
  genre?: string;
  publisher?: string;
  author?: string;
  available?: boolean | string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface CreateBookData {
  title: string;
  authorName: string;
  publisherName: string;
  genreName: string;
  price: number;
  available?: boolean;
  imageUrl?: string;
}

export interface UpdateBookData extends Partial<CreateBookData> {}

export interface FiltersData {
  authors: Author[];
  publishers: Publisher[];
  genres: Genre[];
}
