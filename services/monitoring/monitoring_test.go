package monitoring

import (
	"context"
	"errors"
	"net/http"
	"net/netip"
	"testing"
)

func publicResolver(context.Context, string) ([]netip.Addr, error) {
	return []netip.Addr{netip.MustParseAddr("93.184.216.34")}, nil
}

func TestValidateURLAcceptsPublicDestinations(t *testing.T) {
	ctx := context.Background()

	urls := []string{
		"https://8.8.8.8/health",
		"http://1.1.1.1",
		"https://[2606:4700:4700::1111]/",
		"https://example.com/status",
	}

	for _, raw := range urls {
		t.Run(raw, func(t *testing.T) {
			if err := validateURL(ctx, raw, publicResolver); err != nil {
				t.Errorf("validateURL(%q) = %v, want nil", raw, err)
			}
		})
	}
}

func TestValidateURLRejectsUnsafeDestinations(t *testing.T) {
	ctx := context.Background()

	urls := []string{
		"ftp://8.8.8.8/file",
		"file:///etc/passwd",
		"not a url",
		"http:///health",
		"http://localhost/",
		"http://api.localhost/",
		"http://127.0.0.1/",
		"http://10.1.2.3/",
		"http://172.20.0.1/",
		"http://192.168.0.10/",
		"http://169.254.169.254/latest/meta-data/",
		"http://100.64.0.1/",
		"http://0.0.0.0/",
		"http://[::1]/",
		"http://[fc00::1]/",
		"http://[fe80::1]/",
		"http://[::ffff:127.0.0.1]/",
		"http://metadata.google.internal/",
		"http://user:password@8.8.8.8/",
		"http://8.8.8.8:70000/",
		"http://2130706433/",
		"http://example.123/",
		"https://foo_bar.example.com/",
	}

	for _, raw := range urls {
		t.Run(raw, func(t *testing.T) {
			err := validateURL(ctx, raw, publicResolver)
			if !errors.Is(err, ErrUnsafeURL) {
				t.Errorf("validateURL(%q) = %v, want ErrUnsafeURL", raw, err)
			}
		})
	}
}

func TestValidateURLRejectsHostnamesResolvingToRestrictedAddresses(t *testing.T) {
	ctx := context.Background()

	resolver := func(context.Context, string) ([]netip.Addr, error) {
		return []netip.Addr{
			netip.MustParseAddr("93.184.216.34"),
			netip.MustParseAddr("10.0.0.5"),
		}, nil
	}

	if err := validateURL(ctx, "https://rebind.example.com/", resolver); !errors.Is(err, ErrUnsafeURL) {
		t.Errorf("validateURL with a private address = %v, want ErrUnsafeURL", err)
	}

	resolver = func(context.Context, string) ([]netip.Addr, error) {
		return nil, errors.New("no such host")
	}

	if err := validateURL(ctx, "https://missing.example.com/", resolver); !errors.Is(err, ErrUnsafeURL) {
		t.Errorf("validateURL with an unresolvable host = %v, want ErrUnsafeURL", err)
	}

	resolver = func(context.Context, string) ([]netip.Addr, error) {
		return nil, nil
	}

	if err := validateURL(ctx, "https://empty.example.com/", resolver); !errors.Is(err, ErrUnsafeURL) {
		t.Errorf("validateURL with no addresses = %v, want ErrUnsafeURL", err)
	}
}

func TestIsPublicIP(t *testing.T) {
	public := []string{
		"8.8.8.8",
		"1.1.1.1",
		"93.184.216.34",
		"2606:4700:4700::1111",
	}
	for _, value := range public {
		if addr := netip.MustParseAddr(value); !IsPublicIP(addr) {
			t.Errorf("IsPublicIP(%s) = false, want true", value)
		}
	}

	restricted := []string{
		"0.0.0.0",
		"10.0.0.1",
		"100.64.0.1",
		"127.0.0.1",
		"169.254.169.254",
		"172.16.0.1",
		"192.168.1.1",
		"203.0.113.5",
		"224.0.0.1",
		"255.255.255.255",
		"::",
		"::1",
		"100::1",
		"fc00::1",
		"fe80::1",
		"ff02::1",
		"64:ff9b::102:304",
		"2001::1",
		"2001:db8::1",
		"2002::1",
		"::ffff:10.0.0.1",
	}
	for _, value := range restricted {
		if addr := netip.MustParseAddr(value); IsPublicIP(addr) {
			t.Errorf("IsPublicIP(%s) = true, want false", value)
		}
	}
}

func TestSafeTransportRejectsRestrictedAddresses(t *testing.T) {
	transport := safeTransport(publicResolver)
	t.Cleanup(transport.CloseIdleConnections)

	addresses := []string{
		"127.0.0.1:80",
		"10.0.0.1:80",
		"169.254.169.254:80",
		"[::1]:80",
		"localhost:80",
	}

	for _, address := range addresses {
		t.Run(address, func(t *testing.T) {
			_, err := transport.DialContext(context.Background(), "tcp", address)
			if !errors.Is(err, ErrUnsafeURL) {
				t.Errorf("DialContext(%q) = %v, want ErrUnsafeURL", address, err)
			}
		})
	}
}

func TestSafeTransportFiltersPrivateResolvedAddresses(t *testing.T) {
	resolver := func(context.Context, string) ([]netip.Addr, error) {
		return []netip.Addr{
			netip.MustParseAddr("10.0.0.5"),
			netip.MustParseAddr("93.184.216.34"),
		}, nil
	}

	addrs, err := publicAddresses(context.Background(), "example.com", resolver)
	if err != nil {
		t.Fatalf("publicAddresses() = %v, want nil", err)
	}

	if len(addrs) != 1 || addrs[0] != netip.MustParseAddr("93.184.216.34") {
		t.Errorf("publicAddresses() = %v, want only the public address", addrs)
	}
}

func TestSafeClientRejectsUnsafeRedirects(t *testing.T) {
	client := SafeClient()

	req, err := http.NewRequest(http.MethodGet, "http://127.0.0.1/", nil)
	if err != nil {
		t.Fatalf("building the redirect request: %v", err)
	}

	if err := client.CheckRedirect(req, []*http.Request{req}); !errors.Is(err, ErrUnsafeURL) {
		t.Errorf("CheckRedirect() = %v, want ErrUnsafeURL", err)
	}

	if err := client.CheckRedirect(req, make([]*http.Request, MaxRedirects+1)); err == nil {
		t.Error("CheckRedirect() allowed too many redirects")
	}
}
