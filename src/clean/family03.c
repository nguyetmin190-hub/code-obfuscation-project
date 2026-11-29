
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
    int ch;

    printf("Enter two non-negative integers:\n");

    if (fgets(line, sizeof(line), stdin) == NULL) {
        fprintf(stderr, "Error: no input was provided.\n");
        return 1;
    }

    if (strchr(line, '\n') == NULL) {
        ch = getchar();

        if (ch != '\n' && ch != EOF) {
            while (ch != '\n' && ch != EOF) {
                ch = getchar();
            }

            fprintf(stderr, "Error: input line is too long.\n");
            return 1;
        }
    }

    line[strcspn(line, "\n")] = '\0';

    errno = 0;
    a = strtoll(line, &end, 10);

    if (end == line || errno == ERANGE) {
        fprintf(stderr, "Error: invalid first integer.\n");
        return 1;
    }

    if (!isspace((unsigned char)*end)) {
        fprintf(stderr, "Error: two integers must be separated by whitespace.\n");
        return 1;
    }

    while (isspace((unsigned char)*end)) {
        end++;
    }

    if (*end == '\0') {
        fprintf(stderr, "Error: second integer is missing.\n");
        return 1;
    }

    char *second_start = end;

    errno = 0;
    b = strtoll(second_start, &end, 10);

    if (end == second_start || errno == ERANGE) {
        fprintf(stderr, "Error: invalid second integer.\n");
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
