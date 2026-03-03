import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const code = searchParams.get('code')
    const state = searchParams.get('state')

    if (!code) {
      return NextResponse.redirect(new URL('/login?error=no_code', request.url))
    }

    const appId = process.env.WECHAT_APP_ID
    const appSecret = process.env.WECHAT_APP_SECRET

    const tokenResponse = await fetch(
      `https://api.weixin.qq.com/sns/oauth2/access_token?appid=${appId}&secret=${appSecret}&code=${code}&grant_type=authorization_code`
    )
    const tokenData = await tokenResponse.json()

    if (tokenData.errcode) {
      return NextResponse.redirect(new URL('/login?error=wechat_auth_failed', request.url))
    }

    const { access_token, openid } = tokenData

    const userInfoResponse = await fetch(
      `https://api.weixin.qq.com/sns/userinfo?access_token=${access_token}&openid=${openid}&lang=zh_CN`
    )
    const userInfo = await userInfoResponse.json()

    if (userInfo.errcode) {
      return NextResponse.redirect(new URL('/login?error=get_userinfo_failed', request.url))
    }

    const response = NextResponse.redirect(new URL('/', request.url))

    response.cookies.set('token', 'wechat-token-' + Date.now(), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
    })

    response.cookies.set('user_info', JSON.stringify({
      openid: userInfo.openid,
      nickname: userInfo.nickname,
      headimgurl: userInfo.headimgurl,
    }), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
    })

    return response
  } catch (error) {
    return NextResponse.redirect(new URL('/login?error=server_error', request.url))
  }
}
