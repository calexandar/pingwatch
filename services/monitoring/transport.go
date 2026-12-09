package monitoring

import (
	"context"
	"fmt"
	"net"
	"net/http"
	"net/netip"
	"strings"
	"time"
)

// MaxRedirects is the largest number of redirects a monitor request follows.
const MaxRedirects = 3

// SafeTransport returns a pooled HTTP transport whose dialer resolves every
// host and connects only to validated public addresses. Re-resolving at dial
// time stops DNS rebinding from turning a safe hostname into an internal one.
func SafeTransport() *http.Transport {
	return safeTransport(resolveIPs)
}

func safeTransport(resolve func(context.Context, string) ([]netip.Addr, error)) *http.Transport {
	transport := http.DefaultTransport.(*http.Transport).Clone()
	transport.Proxy = nil

	dialer := &net.Dialer{Timeout: 10 * time.Second, KeepAlive: 30 * time.Second}

	transport.DialContext = func(ctx context.Context, network, address string) (net.Conn, error) {
		host, port, err := net.SplitHostPort(address)
		if err != nil {
			return nil, fmt.Errorf("monitoring: dialing %s: %w", address, err)
		}

		addrs, err := publicAddresses(ctx, host, resolve)
		if err != nil {
			return nil, err
		}

		var lastErr error
		for _, addr := range addrs {
			conn, err := dialer.DialContext(ctx, network, net.JoinHostPort(addr.String(), port))
			if err == nil {
				return conn, nil
			}
			lastErr = err
		}

		return nil, fmt.Errorf("monitoring: dialing %s: %w", address, lastErr)
	}

	return transport
}

// SafeClient returns an HTTP client with the safe transport, a redirect
// policy that revalidates each destination, and a bounded timeout.
func SafeClient() *http.Client {
	client := &http.Client{
		Transport: SafeTransport(),
		Timeout:   10 * time.Second,
	}
	client.CheckRedirect = func(req *http.Request, via []*http.Request) error {
		if len(via) > MaxRedirects {
			return fmt.Errorf("monitoring: stopped after %d redirects", MaxRedirects)
		}

		return ValidateURL(req.Context(), req.URL.String())
	}

	return client
}

func publicAddresses(ctx context.Context, host string, resolve func(context.Context, string) ([]netip.Addr, error)) ([]netip.Addr, error) {
	host = strings.TrimSuffix(strings.ToLower(host), ".")
	if blockedHostname(host) {
		return nil, ErrUnsafeURL
	}

	var addrs []netip.Addr
	if addr, err := netip.ParseAddr(host); err == nil {
		addrs = []netip.Addr{addr}
	} else {
		if !validHostname(host) {
			return nil, ErrUnsafeURL
		}

		resolved, err := resolve(ctx, host)
		if err != nil {
			return nil, fmt.Errorf("monitoring: resolving %s: %w", host, err)
		}
		addrs = resolved
	}

	public := make([]netip.Addr, 0, len(addrs))
	for _, addr := range addrs {
		if IsPublicIP(addr) {
			public = append(public, addr)
		}
	}

	if len(public) == 0 {
		return nil, ErrUnsafeURL
	}

	return public, nil
}
