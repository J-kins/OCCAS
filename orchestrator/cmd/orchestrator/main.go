package main

import (
	"bufio"
	"errors"
	"flag"
	"fmt"
	"log"
	"net"
	"os"
	"os/exec"
	"os/signal"
	"path/filepath"
	"runtime"
	"strings"
	"syscall"
	"time"
)

type service struct {
	name string
	dir  string
	cmd  []string
}

func main() {
	if len(os.Args) < 2 {
		usage()
		os.Exit(1)
	}

	root, err := projectRoot()
	if err != nil {
		log.Fatalf("failed to resolve project root: %v", err)
	}

	switch os.Args[1] {
	case "check":
		runChecks(root)
	case "start":
		startCmd := flag.NewFlagSet("start", flag.ExitOnError)
		migrate := startCmd.Bool("migrate", false, "run php artisan migrate before starting services")
		_ = startCmd.Parse(os.Args[2:])
		startAll(root, *migrate)
	case "prod":
		prodCmd := flag.NewFlagSet("prod", flag.ExitOnError)
		migrate := prodCmd.Bool("migrate", true, "run php artisan migrate before starting production services")
		_ = prodCmd.Parse(os.Args[2:])
		startProduction(root, *migrate)
	default:
		usage()
		os.Exit(1)
	}
}

func usage() {
	fmt.Println("OCCAS Orchestrator")
	fmt.Println("Usage:")
	fmt.Println("  go run ./cmd/orchestrator check                 # verify tools, files, and mysql reachability")
	fmt.Println("  go run ./cmd/orchestrator start [--migrate]     # start backend + frontend dev servers")
	fmt.Println("  go run ./cmd/orchestrator prod [--migrate=true] # build frontend and run production-style services")
}

func projectRoot() (string, error) {
	_, currentFile, _, ok := runtime.Caller(0)
	if !ok {
		return "", fmt.Errorf("runtime caller not available")
	}
	root := filepath.Clean(filepath.Join(filepath.Dir(currentFile), "..", "..", ".."))
	return root, nil
}

func runChecks(root string) {
	checkBinary("php")
	checkBinary("composer")
	checkBinary("node")
	checkBinary("npm")

	mustExist(filepath.Join(root, "backend", "artisan"))
	mustExist(filepath.Join(root, "frontend", "package.json"))
	checkMySQLReachable(filepath.Join(root, "backend", ".env"))
	fmt.Println("All checks passed.")
}

func checkBinary(name string) {
	if _, err := exec.LookPath(name); err != nil {
		log.Fatalf("missing dependency: %s (%v)", name, err)
	}
	fmt.Printf("ok: %s\n", name)
}

func mustExist(path string) {
	if _, err := os.Stat(path); err != nil {
		log.Fatalf("missing required file: %s (%v)", path, err)
	}
	fmt.Printf("ok: %s\n", path)
}

func startAll(root string, migrate bool) {
	if migrate {
		runOrFail(filepath.Join(root, "backend"), "php", "artisan", "migrate", "--force")
	}

	services := []service{
		{
			name: "backend",
			dir:  filepath.Join(root, "backend"),
			cmd:  []string{"php", "artisan", "serve", "--host=127.0.0.1", "--port=8000"},
		},
		{
			name: "frontend",
			dir:  filepath.Join(root, "frontend"),
			cmd:  []string{"npm", "run", "dev", "--", "--host", "127.0.0.1", "--port", "5173"},
		},
	}

	procs := make([]*exec.Cmd, 0, len(services))

	for _, svc := range services {
		cmd := exec.Command(svc.cmd[0], svc.cmd[1:]...)
		cmd.Dir = svc.dir
		cmd.Stdout = os.Stdout
		cmd.Stderr = os.Stderr
		cmd.Stdin = os.Stdin

		if err := cmd.Start(); err != nil {
			stopAll(procs)
			log.Fatalf("failed to start %s: %v", svc.name, err)
		}

		fmt.Printf("started %s (pid=%d)\n", svc.name, cmd.Process.Pid)
		procs = append(procs, cmd)
	}

	fmt.Println("OCCAS is running:")
	fmt.Println("  Backend:  http://127.0.0.1:8000")
	fmt.Println("  Frontend: http://127.0.0.1:5173")
	fmt.Println("Press Ctrl+C to stop all services.")

	sigCh := make(chan os.Signal, 1)
	signal.Notify(sigCh, os.Interrupt, syscall.SIGTERM)

	go func() {
		for _, cmd := range procs {
			if err := cmd.Wait(); err != nil {
				fmt.Printf("service exited: %v\n", err)
			}
			sigCh <- syscall.SIGTERM
		}
	}()

	<-sigCh
	stopAll(procs)
	fmt.Println("All services stopped.")
}

func startProduction(root string, migrate bool) {
	checkBinary("php")
	checkBinary("npm")
	mustExist(filepath.Join(root, "backend", "artisan"))
	mustExist(filepath.Join(root, "frontend", "package.json"))

	checkMySQLReachable(filepath.Join(root, "backend", ".env"))

	if migrate {
		runOrFail(filepath.Join(root, "backend"), "php", "artisan", "migrate", "--force")
	}

	runOrFail(filepath.Join(root, "frontend"), "npm", "run", "build")

	services := []service{
		{
			name: "backend",
			dir:  filepath.Join(root, "backend"),
			cmd:  []string{"php", "artisan", "serve", "--host=127.0.0.1", "--port=8000"},
		},
		{
			name: "frontend-preview",
			dir:  filepath.Join(root, "frontend"),
			cmd:  []string{"npm", "run", "preview", "--", "--host", "127.0.0.1", "--port", "4173"},
		},
	}

	procs := make([]*exec.Cmd, 0, len(services))
	for _, svc := range services {
		cmd := exec.Command(svc.cmd[0], svc.cmd[1:]...)
		cmd.Dir = svc.dir
		cmd.Stdout = os.Stdout
		cmd.Stderr = os.Stderr
		cmd.Stdin = os.Stdin

		if err := cmd.Start(); err != nil {
			stopAll(procs)
			log.Fatalf("failed to start %s: %v", svc.name, err)
		}

		fmt.Printf("started %s (pid=%d)\n", svc.name, cmd.Process.Pid)
		procs = append(procs, cmd)
	}

	fmt.Println("OCCAS production-style services are running:")
	fmt.Println("  Backend API:       http://127.0.0.1:8000")
	fmt.Println("  Frontend preview:  http://127.0.0.1:4173")
	fmt.Println("Press Ctrl+C to stop all services.")

	sigCh := make(chan os.Signal, 1)
	signal.Notify(sigCh, os.Interrupt, syscall.SIGTERM)

	go func() {
		for _, cmd := range procs {
			if err := cmd.Wait(); err != nil {
				fmt.Printf("service exited: %v\n", err)
			}
			sigCh <- syscall.SIGTERM
		}
	}()

	<-sigCh
	stopAll(procs)
	fmt.Println("All services stopped.")
}

func stopAll(procs []*exec.Cmd) {
	for _, cmd := range procs {
		if cmd == nil || cmd.Process == nil {
			continue
		}
		_ = cmd.Process.Signal(os.Interrupt)
	}
}

func runOrFail(dir string, name string, args ...string) {
	cmd := exec.Command(name, args...)
	cmd.Dir = dir
	cmd.Stdout = os.Stdout
	cmd.Stderr = os.Stderr
	cmd.Stdin = os.Stdin

	fmt.Printf("running: %s %s\n", name, strings.Join(args, " "))
	if err := cmd.Run(); err != nil {
		log.Fatalf("command failed (%s %s): %v", name, strings.Join(args, " "), err)
	}
}

func checkMySQLReachable(envPath string) {
	cfg, err := parseEnvFile(envPath)
	if err != nil {
		log.Fatalf("failed to parse backend .env for mysql check: %v", err)
	}

	if strings.ToLower(cfg["DB_CONNECTION"]) != "mysql" {
		fmt.Println("skip mysql reachability check (DB_CONNECTION is not mysql)")
		return
	}

	host := cfg["DB_HOST"]
	port := cfg["DB_PORT"]
	if host == "" {
		host = "127.0.0.1"
	}
	if port == "" {
		port = "3306"
	}

	addr := net.JoinHostPort(host, port)
	conn, err := net.DialTimeout("tcp", addr, 2*time.Second)
	if err != nil {
		log.Fatalf("mysql is not reachable at %s: %v", addr, err)
	}
	_ = conn.Close()
	fmt.Printf("ok: mysql reachable at %s\n", addr)
}

func parseEnvFile(path string) (map[string]string, error) {
	file, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	defer file.Close()

	out := make(map[string]string)
	scanner := bufio.NewScanner(file)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		if strings.HasPrefix(line, "export ") {
			line = strings.TrimSpace(strings.TrimPrefix(line, "export "))
		}
		parts := strings.SplitN(line, "=", 2)
		if len(parts) != 2 {
			continue
		}
		key := strings.TrimSpace(parts[0])
		value := strings.Trim(strings.TrimSpace(parts[1]), `"'`)
		out[key] = value
	}

	if err := scanner.Err(); err != nil {
		return nil, err
	}
	if len(out) == 0 {
		return nil, errors.New("no env variables found")
	}
	return out, nil
}
