import { NextResponse } from "next/server";
import { auth } from "./auth";

export const proxy = auth((request) => {
    console.log(request.auth);
    const isAuthenticated = !!request.auth;

    if (!isAuthenticated) {
        return NextResponse.redirect(
            new URL("/login", request.url)
        );
    }

    return NextResponse.next();
});

export const config = {
    matcher: [
        "/home/:path*",
        "/dashboard/:path*",
        "/links/:path*",
        "/analytics/:path*",
        "/qr-codes/:path*",
        "/bulk/:path*",
        "/domains/:path*",
        "/settings/:path*",
    ],
};