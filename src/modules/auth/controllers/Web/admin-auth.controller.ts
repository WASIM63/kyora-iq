import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
  Session,
  Res,
  Req,
  Query,
} from '@nestjs/common';
import { AuthService } from '../../auth.service';
import { CurrentUser } from '../../../user/decorators/current-user.decorator';
import { AuthGuard } from '../../../../common/guards/auth.guard';
import { Request, Response } from 'express';
import { AdminGuard } from '../../../../common/guards/admin.guard';
import { ChangePasswordDto } from '../../dto/request/change-password.dto';
import { User } from '../../../user/entities/user.entity';
import { UserRole } from '../../../../common/enums';
import { LoginDto } from '../../dto/request/login.dto';

@Controller('admin')
export class AdminAuthController {
  constructor(private authService: AuthService) {}

  @Get('login')
  loadLoginView(
    @Session() session,
    @Res() res: Response,
    @CurrentUser() currentUser: User,
  ) {
    if (session.userId && currentUser?.role === UserRole.ADMIN) {
      return res.redirect('/admin/dashboard');
    }
    return res.render('auth/login', {
      title: 'Login',
      page_title: 'Login',
      folder: 'Authentication',
      layout: 'layouts/layout-without-nav',
      path: 'admin/login',
      data: {
        hello: 'world',
      },
      message: [],
      error: [],
    });
  }

  @Post('login')
  async login(
    @Body() body: LoginDto,
    @Session() session: Record<string, any>,
    @Res() res: Response,
    @Req() req: Request,
    @CurrentUser() currentUser: User,
  ) {
    if (session.userId && currentUser?.role === UserRole.ADMIN) {
      return res.redirect('/admin/dashboard');
    }

    const { email, password } = body;

    const user = await this.authService.validateUser(email, password);

    if (user && user.role === UserRole.ADMIN) {
      session.userId = user.id;
      req.flash('toast', {
        message: 'Logged in successfully!',
        type: 'success',
      });
      return res.redirect('/admin/dashboard');
    }

    req.flash('toast', { message: 'Unauthorised!', type: 'error' });
    res.redirect('/admin/login');
  }

  @Get('user')
  @UseGuards(AuthGuard)
  authUser(@CurrentUser() user: User) {
    return user;
  }

  @Get('changepassword')
  @UseGuards(AuthGuard, AdminGuard)
  async getChangePassword(@Res() res: Response) {
    return res.render('auth/change-password', {
      title: 'Change Password',
      page_title: 'Change Password',
      folder: 'Change Password',
      data: {},
      path: 'admin/changepassword',
    });
  }

  @Post('changepassword')
  @UseGuards(AuthGuard, AdminGuard)
  async changePassword(
    @Body() body: ChangePasswordDto,
    @Req() req: Request,
    @Res() res: Response,
    @CurrentUser() user: User,
  ) {
    await this.authService.changePassword(body, user?.id);
    req.flash('toast', {
      message: 'Password has been changed successfully.',
      type: 'success',
    });
    return res.redirect('/admin/dashboard');
  }

  @Post('logout')
  @UseGuards(AuthGuard)
  logout(@Session() session, @Res() res: Response, @Req() req: Request) {
    session.userId = null;
    req.flash('toast', {
      message: 'Logout successful!',
      type: 'success',
    });
    return res.redirect('/admin/login');
  }
}
