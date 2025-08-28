'use client'
import {
  TextField,
  InputAdornment,
  Button,
} from '@mui/material'
import { Search as SearchIcon } from '@mui/icons-material'

export interface SearchBoxProps {
  value: string
  onChange: (value: string) => void
  onSearch: () => void
  placeholder?: string
  disabled?: boolean
  fullWidth?: boolean
}

export function SearchBox({
  value,
  onChange,
  onSearch,
  placeholder = '搜索...',
  disabled = false,
  fullWidth = true,
}: SearchBoxProps) {
  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !disabled) {
      onSearch()
    }
  }

  return (
    <TextField
      fullWidth={fullWidth}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onKeyPress={handleKeyPress}
      disabled={disabled}
      InputProps={{
        startAdornment: (
          <InputAdornment position="start">
            <SearchIcon />
          </InputAdornment>
        ),
        endAdornment: (
          <InputAdornment position="end">
            <Button
              variant="contained"
              onClick={onSearch}
              disabled={disabled}
            >
              搜索
            </Button>
          </InputAdornment>
        ),
      }}
    />
  )
}
