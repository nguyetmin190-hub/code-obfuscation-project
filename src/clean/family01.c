#include <stdio.h>
#include <stdlib.h>
#include <errno.h>
#include <ctype.h>
#include <string.h>

#define MAX_VALUE 1000000000LL
#define INPUT_SIZE 128

/* Read one decimal integer from the first input line. */
static int read_number(long long *result) {
    char line[INPUT_SIZE];
    char *end;
    long long value;

    if (fgets(line, sizeof(line), stdin) == NULL) {
        return 0;
    }

    /* Reject an incomplete line instead of accepting its truncated prefix. */
    if (strchr(line, '\n') == NULL) {
        int next = getchar();
        if (next != EOF) {
            return 0;
        }
    }

    errno = 0;
    value = strtoll(line, &end, 10);
    if (end == line || errno == ERANGE) {
        return 0;
    }

    while (isspace((unsigned char)*end)) {
        end++;
    }
    if (*end != '\0' || value < 0 || value > MAX_VALUE) {
        return 0;
    }

    *result = value;
    return 1;
}

/* Test divisibility up to sqrt(n), without multiplying divisor * divisor. */
int is_prime(long long n) {
    if (n < 2) {
        return 0;
    }
    if (n == 2) {
        return 1;
    }
    if (n % 2 == 0) {
        return 0;
    }

    for (long long divisor = 3; divisor <= n / divisor; divisor += 2) {
        if (n % divisor == 0) {
            return 0;
        }
    }
    return 1;
}

int main(void) {
    long long n;
    if (!read_number(&n)) {
        fprintf(stderr, "Error: Can nhap mot so nguyen trong khoang 0 den 1000000000\n");
        return 1;
    }

    if (is_prime(n)) {
        printf("Ket qua: So nguyen to\n");
    } else {
        printf("Ket qua: Khong phai so nguyen to\n");
    }
    return 0;
}
