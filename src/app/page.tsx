'use client';
import { 
  Container, 
  Typography, 
  Button, 
  Card, 
  CardContent, 
  CardActions, 
  Box, 
  Grid,
  Paper,
  AppBar,
  Toolbar,
  IconButton
} from '@mui/material';
import { 
  Home as HomeIcon, 
  Favorite as FavoriteIcon, 
  Settings as SettingsIcon,
  Menu as MenuIcon,
  FolderOpen as ProjectIcon
} from '@mui/icons-material';
import Link from 'next/link';

export default function Home() {
  return (
    <>
      {/* 顶部导航栏 */}
      <AppBar position="static" sx={{ mb: 4 }}>
        <Toolbar>
          <IconButton
            size="large"
            edge="start"
            color="inherit"
            aria-label="menu"
            sx={{ mr: 2 }}
          >
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            国际化管理系统
          </Typography>
          <Button
            color="inherit"
            component={Link}
            href="/projects"
            sx={{ mr: 2 }}
          >
            项目管理
          </Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg">
        {/* 欢迎区域 */}
        <Box sx={{ my: 4 }}>
          <Typography variant="h3" component="h1" gutterBottom align="center">
            欢迎使用国际化管理系统
          </Typography>
          <Typography variant="h6" align="center" color="text.secondary" paragraph>
            统一管理您的多语言项目，让国际化变得更简单！
          </Typography>
        </Box>

        {/* 功能卡片网格 */}
        <Box sx={{ mb: 4 }}>
          <Grid container spacing={4}>
            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Card>
                <CardContent>
                  <HomeIcon color="primary" sx={{ fontSize: 40, mb: 2 }} />
                  <Typography gutterBottom variant="h5" component="div">
                    首页
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    国际化管理系统主页，查看系统概览和快速导航。
                  </Typography>
                </CardContent>
                <CardActions>
                  <Button size="small">了解更多</Button>
                  <Button size="small">分享</Button>
                </CardActions>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Card>
                <CardContent>
                  <ProjectIcon color="primary" sx={{ fontSize: 40, mb: 2 }} />
                  <Typography gutterBottom variant="h5" component="div">
                    项目管理
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    管理您的国际化项目，创建、编辑和删除项目，配置多语言支持。
                  </Typography>
                </CardContent>
                <CardActions>
                  <Button 
                    size="small" 
                    component={Link} 
                    href="/projects"
                  >
                    进入项目
                  </Button>
                  <Button size="small">了解更多</Button>
                </CardActions>
              </Card>
            </Grid>

            <Grid size={{ xs: 12, sm: 6, md: 4 }}>
              <Card>
                <CardContent>
                  <SettingsIcon color="action" sx={{ fontSize: 40, mb: 2 }} />
                  <Typography gutterBottom variant="h5" component="div">
                    系统设置
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    配置系统参数，管理用户权限，自定义工作流程。
                  </Typography>
                </CardContent>
                <CardActions>
                  <Button size="small">进入设置</Button>
                  <Button size="small">了解更多</Button>
                </CardActions>
              </Card>
            </Grid>
          </Grid>
        </Box>

        {/* 按钮示例 */}
        <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
          <Typography variant="h4" gutterBottom>
            按钮示例
          </Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
            <Button variant="contained">填充按钮</Button>
            <Button variant="outlined">轮廓按钮</Button>
            <Button variant="text">文本按钮</Button>
            <Button variant="contained" color="secondary">
              次要颜色
            </Button>
            <Button variant="contained" disabled>
              禁用状态
            </Button>
          </Box>
        </Paper>

        {/* 文字样式示例 */}
        <Paper elevation={1} sx={{ p: 4 }}>
          <Typography variant="h4" gutterBottom>
            文字样式示例
          </Typography>
          <Typography variant="h1" gutterBottom>h1. 标题</Typography>
          <Typography variant="h2" gutterBottom>h2. 标题</Typography>
          <Typography variant="h3" gutterBottom>h3. 标题</Typography>
          <Typography variant="h4" gutterBottom>h4. 标题</Typography>
          <Typography variant="h5" gutterBottom>h5. 标题</Typography>
          <Typography variant="h6" gutterBottom>h6. 标题</Typography>
          <Typography variant="subtitle1" gutterBottom>
            subtitle1. 这是一个副标题文本
          </Typography>
          <Typography variant="subtitle2" gutterBottom>
            subtitle2. 这是另一个副标题文本
          </Typography>
          <Typography variant="body1" gutterBottom>
            body1. 这是正文文本。Material-UI 提供了丰富的文字样式选项，
            让你能够创建清晰的视觉层次结构。
          </Typography>
          <Typography variant="body2" gutterBottom>
            body2. 这是另一种正文文本样式，通常用于次要信息。
          </Typography>
          <Typography variant="caption" display="block" gutterBottom>
            caption text
          </Typography>
          <Typography variant="overline" display="block" gutterBottom>
            overline text
          </Typography>
        </Paper>
      </Container>
    </>
  );
}
