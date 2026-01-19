// Package main provides a simple calculator API for demonstrating QLP Scout.
package main

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strconv"
)

// Calculator provides basic arithmetic operations
type Calculator struct {
	History []Operation `json:"history"`
}

// Operation represents a single calculation
type Operation struct {
	A      float64 `json:"a"`
	B      float64 `json:"b"`
	Op     string  `json:"op"`
	Result float64 `json:"result"`
}

// Response is the API response format
type Response struct {
	Success bool        `json:"success"`
	Result  float64     `json:"result,omitempty"`
	Error   string      `json:"error,omitempty"`
	Data    interface{} `json:"data,omitempty"`
}

var calc = &Calculator{}

// Add returns the sum of two numbers
func (c *Calculator) Add(a, b float64) float64 {
	result := a + b
	c.History = append(c.History, Operation{A: a, B: b, Op: "add", Result: result})
	return result
}

// Subtract returns the difference of two numbers
func (c *Calculator) Subtract(a, b float64) float64 {
	result := a - b
	c.History = append(c.History, Operation{A: a, B: b, Op: "subtract", Result: result})
	return result
}

// Multiply returns the product of two numbers
func (c *Calculator) Multiply(a, b float64) float64 {
	result := a * b
	c.History = append(c.History, Operation{A: a, B: b, Op: "multiply", Result: result})
	return result
}

// Divide returns the quotient of two numbers
// BUG: No zero division check - intentional for demo
func (c *Calculator) Divide(a, b float64) float64 {
	result := a / b
	c.History = append(c.History, Operation{A: a, B: b, Op: "divide", Result: result})
	return result
}

// Power returns a raised to the power of b
func (c *Calculator) Power(a, b float64) float64 {
	result := 1.0
	for i := 0; i < int(b); i++ {
		result *= a
	}
	c.History = append(c.History, Operation{A: a, B: b, Op: "power", Result: result})
	return result
}

// Factorial returns the factorial of n
func Factorial(n int) int {
	if n <= 1 {
		return 1
	}
	return n * Factorial(n-1)
}

// IsPrime checks if a number is prime
func IsPrime(n int) bool {
	if n < 2 {
		return false
	}
	for i := 2; i*i <= n; i++ {
		if n%i == 0 {
			return false
		}
	}
	return true
}

// Fibonacci returns the nth Fibonacci number
func Fibonacci(n int) int {
	if n <= 1 {
		return n
	}
	a, b := 0, 1
	for i := 2; i <= n; i++ {
		a, b = b, a+b
	}
	return b
}

// parseFloatParam extracts a float parameter from query string
func parseFloatParam(r *http.Request, name string) (float64, error) {
	val := r.URL.Query().Get(name)
	if val == "" {
		return 0, fmt.Errorf("missing parameter: %s", name)
	}
	return strconv.ParseFloat(val, 64)
}

// handleCalculate handles the /calculate endpoint
func handleCalculate(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	op := r.URL.Query().Get("op")
	a, errA := parseFloatParam(r, "a")
	b, errB := parseFloatParam(r, "b")

	if errA != nil || errB != nil {
		json.NewEncoder(w).Encode(Response{Success: false, Error: "Invalid parameters"})
		return
	}

	var result float64
	switch op {
	case "add":
		result = calc.Add(a, b)
	case "subtract":
		result = calc.Subtract(a, b)
	case "multiply":
		result = calc.Multiply(a, b)
	case "divide":
		result = calc.Divide(a, b)
	case "power":
		result = calc.Power(a, b)
	default:
		json.NewEncoder(w).Encode(Response{Success: false, Error: "Unknown operation"})
		return
	}

	json.NewEncoder(w).Encode(Response{Success: true, Result: result})
}

// handleHistory returns calculation history
func handleHistory(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(Response{Success: true, Data: calc.History})
}

// handleHealth returns health status
func handleHealth(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(map[string]string{"status": "ok"})
}

func main() {
	http.HandleFunc("/calculate", handleCalculate)
	http.HandleFunc("/history", handleHistory)
	http.HandleFunc("/health", handleHealth)

	fmt.Println("Calculator API running on :8090")
	log.Fatal(http.ListenAndServe(":8090", nil))
}
