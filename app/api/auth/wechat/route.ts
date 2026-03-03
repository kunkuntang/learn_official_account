import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const appId = process.env.WECHAT_APP_ID
    const redirectUri = encodeURIComponent(`${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/api/auth/wechat/callback`)
    const scope = 'snsapi_userinfo'
    const state = Math.random().toString(36).substring(7)

    const wechatAuthUrl = `https://open.weixin.qq.com/connect/oauth2/authorize?appid=${appId}&redirect_uri=${redirectUri}&response_type=code&scope=${scope}&state=${state}#wechat_redirect`

    return NextResponse.redirect(wechatAuthUrl)
  } catch (error) {
    return NextResponse.json(
      { message: '微信登录失败，请稍后重试' },
      { status: 500 }
    )
  }
}
