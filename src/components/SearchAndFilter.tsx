'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface SearchAndFilterProps {
  onSearch: (query: string) => void;
  onFilter: (filters: FilterOptions) => void;
  placeholder?: string;
  filterOptions?: FilterConfig[];
}

interface FilterConfig {
  key: string;
  label: string;
  type: 'select' | 'range' | 'checkbox';
  options?: { value: string; label: string }[];
  min?: number;
  max?: number;
}

interface FilterOptions {
  [key: string]: any;
}

export function SearchAndFilter({
  onSearch,
  onFilter,
  placeholder = 'Search...',
  filterOptions = []
}: SearchAndFilterProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState<FilterOptions>({});
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    const delayedSearch = setTimeout(() => {
      onSearch(searchQuery);
    }, 300);

    return () => clearTimeout(delayedSearch);
  }, [searchQuery, onSearch]);

  useEffect(() => {
    onFilter(filters);
  }, [filters, onFilter]);

  const handleFilterChange = (key: string, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const clearFilters = () => {
    setFilters({});
    setSearchQuery('');
  };

  const renderFilterInput = (config: FilterConfig) => {
    const value = filters[config.key];

    switch (config.type) {
      case 'select':
        return (
          <select
            value={value || ''}
            onChange={(e) => handleFilterChange(config.key, e.target.value)}
            className='flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50'
          >
            <option value=''>All</option>
            {config.options?.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        );

      case 'range':
        return (
          <div className='flex space-x-2'>
            <Input
              type='number'
              placeholder={`Min ${config.min || 0}`}
              value={value?.min || ''}
              onChange={(e) => handleFilterChange(config.key, {
                ...value,
                min: e.target.value ? parseInt(e.target.value) : undefined
              })}
              min={config.min}
              max={config.max}
            />
            <Input
              type='number'
              placeholder={`Max ${config.max || 100}`}
              value={value?.max || ''}
              onChange={(e) => handleFilterChange(config.key, {
                ...value,
                max: e.target.value ? parseInt(e.target.value) : undefined
              })}
              min={config.min}
              max={config.max}
            />
          </div>
        );

      case 'checkbox':
        return (
          <div className='space-y-2'>
            {config.options?.map((option) => (
              <label key={option.value} className='flex items-center space-x-2'>
                <input
                  type='checkbox'
                  checked={value?.includes(option.value) || false}
                  onChange={(e) => {
                    const currentValues = value || [];
                    const newValues = e.target.checked
                      ? [...currentValues, option.value]
                      : currentValues.filter((v: string) => v !== option.value);
                    handleFilterChange(config.key, newValues);
                  }}
                  className='rounded border-gray-300'
                />
                <span className='text-sm'>{option.label}</span>
              </label>
            ))}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className='space-y-4'>
      {/* Search Bar */}
      <div className='flex space-x-2'>
        <Input
          type='text'
          placeholder={placeholder}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className='flex-1'
        />
        {filterOptions.length > 0 && (
          <Button
            variant='outline'
            onClick={() => setShowFilters(!showFilters)}
          >
            Filters {Object.keys(filters).length > 0 && `(${Object.keys(filters).length})`}
          </Button>
        )}
        {(Object.keys(filters).length > 0 || searchQuery) && (
          <Button variant='ghost' onClick={clearFilters}>
            Clear
          </Button>
        )}
      </div>

      {/* Filters Panel */}
      {showFilters && filterOptions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className='text-lg'>Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-3'>
              {filterOptions.map((config) => (
                <div key={config.key} className='space-y-2'>
                  <Label htmlFor={config.key}>{config.label}</Label>
                  {renderFilterInput(config)}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
