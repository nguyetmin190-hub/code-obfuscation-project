/*
 * Mã nhóm mẫu: family03
 * Người phụ trách: Minh
 * Chức năng: Tìm ước chung lớn nhất.
 * Hồ sơ và quy ước nhập/xuất: docs/families/family03.md
 */
#include <stdio.h>
#include <stdlib.h>
#include <errno.h>
#include <ctype.h>
#include <string.h>

long long gcd(long long a, long long b) {
    while (b != 0) {
        long long remainder = a % b;
        a = b;
        b = remainder;
    }
    return a;
}

int main(void) {
    char line[256];
    char *end;
    long long a, b;

    printf("Enter two non-negative integers:\n");

    if (fgets(line, sizeof(line), stdin) == NULL) {
        fprintf(stderr, "Error: no input was provided.\n");
        return 1;
    }

    if (strchr(line, '\n') == NULL && strlen(line) == sizeof(line) - 1) {
        fprintf(stderr, "Error: input line is too long.\n");
        return 1;
    }

    errno = 0;
    a = strtoll(line, &end, 10);

    if (end == line || errno == ERANGE) {
        fprintf(stderr, "Error: invalid first integer.\n");
        return 1;
    }

    if (*end != '\0' && !isspace((unsigned char)*end)) {
        fprintf(stderr, "Error: integers must be separated by whitespace.\n");
        return 1;
    }

    while (isspace((unsigned char)*end)) {
        end++;
    }

    if (*end == '\0') {
        fprintf(stderr, "Error: second integer is missing.\n");
        return 1;
    }

    errno = 0;
    char *second = end;
    b = strtoll(second, &end, 10);
    if (end == second) {
        fprintf(stderr, "Error: invalid second integer.\n");
        return 1;
    }

    if (errno == ERANGE) {
        fprintf(stderr, "Error: second integer is out of range.\n");
        return 1;
    }

    while (isspace((unsigned char)*end)) {
        end++;
    }

    if (*end != '\0') {
        fprintf(stderr, "Error: input must contain exactly two integers.\n");
        return 1;
    }

    if (a < 0 || b < 0) {
        fprintf(stderr, "Error: negative integers are not allowed.\n");
        return 1;
    }

    if (a == 0 && b == 0) {
        fprintf(stderr, "Error: GCD of 0 and 0 is undefined.\n");
        return 1;
    }

    printf("Calculating the greatest common divisor...\n");
    printf("GCD = %lld\n", gcd(a, b));
    printf("Calculation completed successfully.\n");

    return 0;
}
