# Local demonstration through Cloudflare Tunnel

The website and API use one public hostname. Cloudflare forwards to port 5173;
Vite forwards `/api/*` to FastAPI on port 8000, including authenticated media
requests. Visitors never connect to their own localhost or directly to port 8000.

These instructions assume cloudflared, Vite, and FastAPI run on the same machine.
With containers, use the backend service address in `VITAGUARD_API_TARGET` and
bind Vite to an interface reachable by cloudflared instead of container loopback.

1. Copy `frontend/.env.example` to `frontend/.env.local`.
2. Set `VITAGUARD_TUNNEL_HOSTS` to your exact public hostname, for example
   `health.example.com`. For multiple hostnames, separate them with commas.
   Do not include a protocol, port, or path. Keep `VITE_API_BASE_URL` empty.
3. Start the backend from `backend/` using the existing configured Python
   environment and backend `.env`:

   ```sh
   ./venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
   ```

4. Start the frontend from `frontend/`:

   ```sh
   npm ci
   npm run dev
   ```

5. Configure your Cloudflare Tunnel public hostname to use service type HTTP
   and URL `http://127.0.0.1:5173`.
6. Open your public URL and check `/api/hospitals` on that same hostname. It
   should return JSON, rather than the frontend HTML. Confirm login, saved
   records, and authenticated images work through the public hostname.

Restart Vite after changing `.env.local`. For a temporary Quick Tunnel, run
`cloudflared tunnel --url http://127.0.0.1:5173`, put the generated exact
`*.trycloudflare.com` hostname in `VITAGUARD_TUNNEL_HOSTS`, and restart Vite.
Do not allow every hostname with `allowedHosts: true`.

Both processes and cloudflared must remain running. Port 8000 can stay bound
to loopback. The browser uses one origin, so this tunnel setup does not require
adding a separate API domain or relaxing backend CORS. If the backend runs in
production mode, its existing configuration still requires `CORS_ORIGINS`;
set it to your public HTTPS origin and keep a strong `JWT_SECRET`.

This Vite setup is for demonstrations. For persistent hosting, serve `npm run
build` output with Nginx or Caddy and proxy `/api/*` to FastAPI. That reverse
proxy can listen on 5173 so the Cloudflare Tunnel target stays the same.
`npm run preview` also supports the proxy for checking a build locally, but
is not a production server.
