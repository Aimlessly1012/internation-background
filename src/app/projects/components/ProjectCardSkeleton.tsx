'use client'
import {
  Card,
  CardContent,
  CardActions,
  Skeleton,
  Box,
  Stack,
} from '@mui/material'

export function ProjectCardSkeleton() {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Skeleton variant="text" sx={{ fontSize: '1.5rem', mb: 1 }} />
        <Skeleton variant="text" width="60%" sx={{ mb: 2 }} />
        
        <Box sx={{ mb: 2 }}>
          <Skeleton variant="text" width="40%" sx={{ mb: 1 }} />
          <Stack direction="row" spacing={1}>
            <Skeleton variant="rounded" width={60} height={24} />
            <Skeleton variant="rounded" width={80} height={24} />
            <Skeleton variant="rounded" width={50} height={24} />
          </Stack>
        </Box>
        
        <Box sx={{ mb: 2 }}>
          <Skeleton variant="text" width="40%" sx={{ mb: 1 }} />
          <Stack direction="row" spacing={1}>
            <Skeleton variant="rounded" width={100} height={24} />
            <Skeleton variant="rounded" width={120} height={24} />
          </Stack>
        </Box>
        
        <Skeleton variant="text" width="80%" />
      </CardContent>
      
      <CardActions>
        <Skeleton variant="rounded" width={60} height={32} />
        <Skeleton variant="rounded" width={60} height={32} />
        <Skeleton variant="rounded" width={60} height={32} />
      </CardActions>
    </Card>
  )
}
