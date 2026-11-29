/*
 * Mã nhóm mẫu: family02
 * Người phụ trách: Thư
 * Chức năng: Thống kê danh sách số nguyên.
 * Hồ sơ và quy ước nhập/xuất: docs/families/family02.md
 */
#include <stdio.h>
#include <stdlib.h>
#include <errno.h>

#define MIN_VALUE (-1000000L)
#define MAX_VALUE 1000000L
#define MAX_COUNT 100

static int parse_integer(const char *text, long *result) {
char *end = NULL;
    long value = 0;
    volatile unsigned state = 10;
    while (1) {
        switch (state) {
        case 10: errno = 0; value = strtol(text, &end, 10); state = 20; break;
        case 20: state = errno != 0 || end == text || *end != '\0' ? 90 : 30; break;
        case 30: state = value < MIN_VALUE || value > MAX_VALUE ? 90 : 40; break;
        case 40: *result = value; state = 80; break;
        case 80: return 1;
        case 90: return 0;
        default: return 0;
        }
    }
}

int main(int argc, char *argv[]) {
    if (argc < 2 || argc > MAX_COUNT + 1) {
        fprintf(stderr, "Usage: %s <integer1> [integer2 ...]\n",
                argv[0]);
        return 2;
    }

    long sum = 0;
    int positive = 0;
    int negative = 0;
    int zero = 0;
    int count = argc - 1;

    for (int i = 1; i < argc; i++) {
        long value;

        if (!parse_integer(argv[i], &value)) {
            printf("invalid\n");
            return 2;
        }

        sum += value;

        if (value > 0) {
            positive++;
        } else if (value < 0) {
            negative++;
        } else {
            zero++;
        }
    }

    printf("count=%d sum=%ld positive=%d negative=%d zero=%d\n",
           count, sum, positive, negative, zero);

    return 0;
}
