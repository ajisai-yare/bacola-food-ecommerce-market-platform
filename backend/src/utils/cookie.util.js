const expire_days = Number(process.env.JWT_COOKIE_EXPIRES_IN);

exports.setCookie = async (res, token) => {
    res.cookie(process.env.COOKIE_NAME, token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
        expires: new Date(Date.now() + expire_days * 24 * 60 * 60 * 1000),
    });
};

exports.getCookie = (req) => {
    return req.cookies ? req.cookies[process.env.COOKIE_NAME] : null;
}

exports.clearCookie = (res) => {
    res.clearCookie(process.env.COOKIE_NAME);
    res.cookie(process.env.COOKIE_NAME, '', {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: process.env.NODE_ENV === 'production' ? 'None' : 'Lax',
        expires: new Date(0),
    });
}
