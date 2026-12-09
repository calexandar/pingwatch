package monitoring

import (
	"context"
	"errors"
	"fmt"
	"net"
	"net/netip"
	"net/url"
	"strconv"
	"strings"
)

// ErrUnsafeURL reports a URL that could reach a local, private, reserved, or
// cloud metadata service. Callers should show a friendly validation message.
var ErrUnsafeURL = errors.New("monitoring: the URL does not point to a public HTTP or HTTPS address")

var resolveIPs = func(ctx context.Context, host string) ([]netip.Addr, error) {
	return net.DefaultResolver.LookupNetIP(ctx, "ip", host)
}

// ValidateURL rejects unsafe monitor destinations. It checks the scheme,
// hostname, port, and every address the host resolves to.
func ValidateURL(ctx context.Context, rawURL string) error {
	return validateURL(ctx, rawURL, resolveIPs)
}

func validateURL(ctx context.Context, rawURL string, resolve func(context.Context, string) ([]netip.Addr, error)) error {
	parsed, err := url.Parse(strings.TrimSpace(rawURL))
	if err != nil {
		return invalidURL(rawURL, "it is not a valid URL")
	}

	scheme := strings.ToLower(parsed.Scheme)
	if scheme != "http" && scheme != "https" {
		return invalidURL(rawURL, "only HTTP and HTTPS are supported")
	}

	if parsed.User != nil {
		return invalidURL(rawURL, "URLs may not contain credentials")
	}

	host := strings.TrimSuffix(strings.ToLower(parsed.Hostname()), ".")
	if host == "" {
		return invalidURL(rawURL, "it has no hostname")
	}

	if port := parsed.Port(); port != "" {
		number, err := strconv.Atoi(port)
		if err != nil || number < 1 || number > 65535 {
			return invalidURL(rawURL, "it has an invalid port")
		}
	}

	if blockedHostname(host) {
		return invalidURL(rawURL, "it points to a local or internal hostname")
	}

	if addr, err := netip.ParseAddr(host); err == nil {
		if !IsPublicIP(addr) {
			return invalidURL(rawURL, "it points to a private, reserved, or metadata address")
		}

		return nil
	}

	if !validHostname(host) {
		return invalidURL(rawURL, "it has an invalid hostname")
	}

	addrs, err := resolve(ctx, host)
	if err != nil {
		return invalidURL(rawURL, "its hostname could not be resolved")
	}
	if len(addrs) == 0 {
		return invalidURL(rawURL, "its hostname did not resolve to an address")
	}

	for _, addr := range addrs {
		if !IsPublicIP(addr) {
			return invalidURL(rawURL, "its hostname resolves to a private, reserved, or metadata address")
		}
	}

	return nil
}

func invalidURL(rawURL, reason string) error {
	return fmt.Errorf("%w: %s: %s", ErrUnsafeURL, reason, rawURL)
}

func blockedHostname(host string) bool {
	if host == "localhost" || strings.HasSuffix(host, ".localhost") {
		return true
	}

	if host == "metadata" || host == "metadata.google.internal" || host == "metadata.goog" || host == "instance-data" {
		return true
	}

	for _, suffix := range []string{".local", ".internal", ".lan", ".home", ".corp", ".intranet", ".private"} {
		if strings.HasSuffix(host, suffix) {
			return true
		}
	}

	return false
}

func validHostname(host string) bool {
	if len(host) == 0 || len(host) > 253 || !strings.Contains(host, ".") {
		return false
	}

	labels := strings.Split(host, ".")
	for i, label := range labels {
		if len(label) == 0 || len(label) > 63 {
			return false
		}
		if label[0] == '-' || label[len(label)-1] == '-' {
			return false
		}
		for _, r := range label {
			if !(r >= 'a' && r <= 'z' || r >= 'A' && r <= 'Z' || r >= '0' && r <= '9' || r == '-') {
				return false
			}
		}

		if i == len(labels)-1 && strings.Trim(label, "0123456789") == "" {
			return false
		}
	}

	return true
}

var blockedPrefixes = []netip.Prefix{
	netip.MustParsePrefix("0.0.0.0/8"),
	netip.MustParsePrefix("10.0.0.0/8"),
	netip.MustParsePrefix("100.64.0.0/10"),
	netip.MustParsePrefix("127.0.0.0/8"),
	netip.MustParsePrefix("169.254.0.0/16"),
	netip.MustParsePrefix("172.16.0.0/12"),
	netip.MustParsePrefix("192.0.0.0/24"),
	netip.MustParsePrefix("192.0.2.0/24"),
	netip.MustParsePrefix("192.88.99.0/24"),
	netip.MustParsePrefix("192.168.0.0/16"),
	netip.MustParsePrefix("198.18.0.0/15"),
	netip.MustParsePrefix("198.51.100.0/24"),
	netip.MustParsePrefix("203.0.113.0/24"),
	netip.MustParsePrefix("224.0.0.0/4"),
	netip.MustParsePrefix("240.0.0.0/4"),
	netip.MustParsePrefix("::/128"),
	netip.MustParsePrefix("::1/128"),
	netip.MustParsePrefix("100::/64"),
	netip.MustParsePrefix("fc00::/7"),
	netip.MustParsePrefix("fe80::/10"),
	netip.MustParsePrefix("ff00::/8"),
	netip.MustParsePrefix("64:ff9b::/96"),
	netip.MustParsePrefix("64:ff9b:1::/48"),
	netip.MustParsePrefix("2001::/32"),
	netip.MustParsePrefix("2001:db8::/32"),
	netip.MustParsePrefix("2002::/16"),
}

// IsPublicIP reports whether addr is a globally routable address that is safe
// for an uptime monitor to contact.
func IsPublicIP(addr netip.Addr) bool {
	if !addr.IsValid() {
		return false
	}

	addr = addr.Unmap()
	if addr.Zone() != "" {
		return false
	}

	if addr.IsUnspecified() || addr.IsLoopback() || addr.IsPrivate() ||
		addr.IsMulticast() || addr.IsLinkLocalUnicast() || addr.IsLinkLocalMulticast() ||
		addr.IsInterfaceLocalMulticast() {
		return false
	}

	for _, prefix := range blockedPrefixes {
		if prefix.Contains(addr) {
			return false
		}
	}

	return true
}
